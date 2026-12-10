/**
 * On-demand SignalR client for the Ting live voltage gauge.
 *
 * A connection exists only while at least one troubleshooting-page viewer
 * is subscribed. It is never opened by GET /, and samples are not written
 * into the Home Assistant payload.
 *
 * Protocol, from the public ha-whisker-ting client (not from guessing):
 *   wss://signalr.api.wskr.io/dataHub
 *   Origin: ionic://localhost
 *   text handshake {"protocol":"messagepack","version":1}<0x1e>
 *   UnInitializeStreaming then InitializeStreaming
 *   arguments: [{ StationId, DataElement: "ComboBinaryData" }, apiKey, userId]
 *   StationId is the device serial
 *   samples arrive as updateComboBinaryData
 * The api key is an invocation argument. It is never included in events
 * sent to the browser. SIGNALR_URL overrides the hub for a local stand-in.
 */

import WebSocket, { RawData } from "ws";
import { configuredSecrets, redact, redactString } from "./debug";
import {
  HANDSHAKE,
  closeError,
  completionError,
  decodeFrame,
  encodeInvocation,
  encodePing,
  extractVoltage,
  splitFrames,
} from "./signalr";
import { recordError } from "./trace";
import { fetchUpstreamJson } from "./upstream";
import { GlobalVars } from "./utils";
import { deviceSerial } from "./voltage";

export const SIGNALR_HUB = "wss://signalr.api.wskr.io/dataHub";

const PING_MS = 15000;
const MAX_RECONNECTS = 2;

export type LiveEvent =
  | { type: "status"; state: string; message: string }
  | {
      type: "sample";
      at: string;
      stationId: string;
      voltage: number;
      voltageHi: number | null;
      voltageLo: number | null;
      dataTimeUtc: string | null;
      payload: unknown;
    }
  | { type: "error"; message: string }
  | { type: "closed"; message: string };

type Listener = (event: LiveEvent) => void;

class LiveVoltage {
  private readonly listeners = new Set<Listener>();
  private generation = 0;
  private socket: WebSocket | null = null;
  private ping: ReturnType<typeof setInterval> | null = null;
  private invocation = 0;
  private lastArgs: unknown[] = [];
  private subscribed = false;
  private handshakePending = true;
  private terminalMessage: string | null = null;
  private releaseSocket: (() => void) | null = null;

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    if (this.listeners.size === 1) {
      const generation = ++this.generation;
      void this.run(generation);
    }
    let open = true;
    return () => {
      if (!open) {
        return;
      }
      open = false;
      this.listeners.delete(listener);
      if (this.listeners.size === 0) {
        this.stop("The page closed the live stream. The hub subscription was released.");
      }
    };
  }

  private emit(event: LiveEvent): void {
    const safe = sanitizeEvent(event);
    for (const listener of [...this.listeners]) {
      try {
        listener(safe);
      } catch (err) {
        this.listeners.delete(listener);
        recordError(
          "live-voltage",
          err instanceof Error ? err.message : String(err)
        );
      }
    }
  }

  private stop(message: string): void {
    this.generation += 1;
    this.closeSocket();
    this.emit({ type: "closed", message });
  }

  private async run(generation: number): Promise<void> {
    let reconnects = 0;
    while (generation === this.generation && this.listeners.size > 0) {
      try {
        await this.session(generation);
        return;
      } catch (err) {
        const retry = !(err instanceof Error && err.name === "LiveConfigError");
        const message = safeText(err instanceof Error ? err.message : String(err));
        this.emit({ type: "error", message });
        recordError("live-voltage", message);
        this.closeSocket();
        if (!retry || generation !== this.generation || this.listeners.size === 0) {
          this.emit({
            type: "closed",
            message: "Live stream stopped. GET / is unaffected.",
          });
          return;
        }
        if (reconnects >= MAX_RECONNECTS) {
          this.emit({
            type: "closed",
            message:
              "Stopped after repeated hub errors. Turn the stream off and on to try again. GET / is unaffected.",
          });
          this.generation += 1;
          return;
        }
        reconnects += 1;
        this.emit({
          type: "status",
          state: "reconnect",
          message: `Reconnecting (${reconnects} of ${MAX_RECONNECTS})`,
        });
        await delay(1000);
      }
    }
  }

  private async session(generation: number): Promise<void> {
    const apiKey = (process.env.API_KEY ?? "").trim();
    const userId = (process.env.USER_ID ?? "").trim();
    if (!apiKey || !userId) {
      throw configError("USER_ID and API_KEY must both be set before opening the live stream");
    }

    this.emit({
      type: "status",
      state: "lookup",
      message: "Fetching the device serial from the user document",
    });
    const user = await fetchUpstreamJson(
      "live-user",
      `${GlobalVars.api}/Users/${userId}`,
      { timeoutMs: 8000 }
    );
    if (generation !== this.generation) {
      return;
    }
    const serial = serialOf(user);
    if (!serial) {
      throw configError(
        "The user document has no devices[0].serialNumber, so there is no StationId to subscribe"
      );
    }

    const args = [
      { StationId: serial, DataElement: "ComboBinaryData" },
      apiKey,
      userId,
    ];
    this.lastArgs = args;
    const url = hubUrl();
    this.emit({
      type: "status",
      state: "connecting",
      message: `Connecting to ${url} for station ${serial}`,
    });

    const socket = new WebSocket(url, {
      headers: {
        Origin: "ionic://localhost",
        "x-wl-api-key": apiKey,
      },
      perMessageDeflate: false,
      handshakeTimeout: 10000,
    });
    this.socket = socket;
    this.subscribed = false;
    this.handshakePending = true;
    this.terminalMessage = null;

    const finished = new Promise<void>(resolve => {
      this.releaseSocket = resolve;
    });

    socket.on("message", (data: RawData, isBinary: boolean) => {
      if (generation !== this.generation) {
        return;
      }
      this.onMessage(socket, data, isBinary, serial);
    });
    socket.on("error", (err: Error) => {
      const message = safeText(err instanceof Error ? err.message : String(err));
      if (message) {
        this.terminalMessage = message;
      }
    });
    socket.on("close", () => {
      this.finishSocketWait();
    });

    try {
      await waitOpen(socket);
      if (generation !== this.generation) {
        return;
      }
      socket.send(HANDSHAKE);
      await finished;
      if (generation === this.generation && this.listeners.size > 0) {
        throw new Error(this.terminalMessage ?? "The hub connection closed.");
      }
    } finally {
      if (this.socket === socket) {
        this.closeSocket();
      }
    }
  }

  private onMessage(
    socket: WebSocket,
    data: RawData,
    isBinary: boolean,
    serial: string
  ): void {
    if (!isBinary && this.handshakePending && !this.subscribed) {
      const text = Buffer.from(asBytes(data)).toString("utf8");
      this.handshakePending = false;
      try {
        assertHandshake(text);
      } catch (err) {
        this.terminalMessage = safeText(err instanceof Error ? err.message : String(err));
        this.finishSocketWait();
        return;
      }
      this.emit({
        type: "status",
        state: "subscribed",
        message: `Handshake ok. Station ${serial} (device serial): UnInitializeStreaming, then InitializeStreaming for ComboBinaryData`,
      });
      try {
        socket.send(
          encodeInvocation(this.nextId(), "UnInitializeStreaming", this.lastArgs)
        );
        socket.send(
          encodeInvocation(this.nextId(), "InitializeStreaming", this.lastArgs)
        );
        this.subscribed = true;
        this.startPing(socket);
      } catch (err) {
        this.terminalMessage = safeText(err instanceof Error ? err.message : String(err));
        this.finishSocketWait();
      }
      return;
    }
    if (!isBinary) {
      const text = Buffer.from(asBytes(data)).toString("utf8").replace(/\x1e/g, "").trim();
      if (text) {
        this.emit({ type: "status", state: "hub", message: safeText(text).slice(0, 500) });
      }
      return;
    }
    try {
      this.onHubFrame(asBytes(data), serial);
    } catch (err) {
      this.emit({
        type: "error",
        message: safeText(err instanceof Error ? err.message : String(err)),
      });
    }
  }

  private onHubFrame(data: Uint8Array, serial: string): void {
    for (const frame of splitFrames(data)) {
      const message = decodeFrame(frame);
      const rejected = completionError(message);
      if (rejected) {
        const messageText = safeText(`Streaming subscription rejected: ${rejected}`);
        this.emit({ type: "error", message: messageText });
        recordError("live-voltage", messageText);
        continue;
      }
      if (Array.isArray(message) && message[0] === 7) {
        const reason = closeError(message);
        if (reason) {
          this.emit({ type: "error", message: safeText(reason) });
        }
        continue;
      }
      const sample = extractVoltage(message);
      if (!sample) {
        continue;
      }
      this.emit({
        type: "sample",
        at: new Date().toISOString(),
        stationId: serial,
        voltage: sample.voltage,
        voltageHi: sample.voltageHi,
        voltageLo: sample.voltageLo,
        dataTimeUtc: sample.dataTimeUtc,
        payload: redact(jsonSafe(sample.payload)),
      });
    }
  }

  private startPing(socket: WebSocket): void {
    if (this.ping) {
      clearInterval(this.ping);
    }
    this.ping = setInterval(() => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(encodePing());
      }
    }, PING_MS);
  }

  private nextId(): string {
    this.invocation += 1;
    return String(this.invocation);
  }

  private closeSocket(): void {
    if (this.ping) {
      clearInterval(this.ping);
      this.ping = null;
    }
    const socket = this.socket;
    this.socket = null;
    this.handshakePending = true;
    if (socket && this.subscribed && socket.readyState === WebSocket.OPEN) {
      try {
        socket.send(
          encodeInvocation(this.nextId(), "UnInitializeStreaming", this.lastArgs)
        );
      } catch {
        // The socket is already closing.
      }
    }
    this.subscribed = false;
    if (socket) {
      socket.removeAllListeners();
      socket.on("error", () => undefined);
      if (
        socket.readyState === WebSocket.OPEN ||
        socket.readyState === WebSocket.CONNECTING
      ) {
        try {
          socket.close();
        } catch {
          // Ignore a close race.
        }
      }
    }
    this.finishSocketWait();
  }

  private finishSocketWait(): void {
    const release = this.releaseSocket;
    this.releaseSocket = null;
    if (release) {
      release();
    }
  }
}

function hubUrl(): string {
  const override = (process.env.SIGNALR_URL ?? "").trim();
  return override || SIGNALR_HUB;
}

function serialOf(user: unknown): string {
  if (!user || typeof user !== "object") {
    return "";
  }
  const devices = (user as { devices?: unknown }).devices;
  if (!Array.isArray(devices) || devices.length === 0) {
    return "";
  }
  return deviceSerial(devices[0]);
}

function assertHandshake(text: string): void {
  const trimmed = text.trim();
  const jsonText = trimmed.endsWith("\x1e") ? trimmed.slice(0, -1) : trimmed;
  if (!jsonText) {
    return;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error("SignalR handshake response was not JSON");
  }
  if (
    parsed &&
    typeof parsed === "object" &&
    "error" in parsed &&
    (parsed as { error?: unknown }).error
  ) {
    throw new Error(
      `SignalR handshake failed: ${String((parsed as { error: unknown }).error)}`
    );
  }
}

function asBytes(data: RawData): Uint8Array {
  if (Array.isArray(data)) {
    return Buffer.concat(data);
  }
  if (Buffer.isBuffer(data)) {
    return data;
  }
  return new Uint8Array(data);
}

function waitOpen(socket: WebSocket): Promise<void> {
  if (socket.readyState === WebSocket.OPEN) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const fail = (err: Error) => {
      cleanup();
      reject(err);
    };
    const ok = () => {
      cleanup();
      resolve();
    };
    const cleanup = () => {
      socket.off("open", ok);
      socket.off("error", onError);
    };
    const onError = (err: Error) => fail(err instanceof Error ? err : new Error(String(err)));
    socket.once("open", ok);
    socket.once("error", onError);
  });
}

function configError(message: string): Error {
  const err = new Error(message);
  err.name = "LiveConfigError";
  return err;
}

function safeText(value: string): string {
  return redactString(value, configuredSecrets()).slice(0, 2000);
}

function sanitizeEvent(event: LiveEvent): LiveEvent {
  if (event.type === "sample") {
    return event;
  }
  if (event.type === "status") {
    return { ...event, message: safeText(event.message) };
  }
  if (event.type === "error" || event.type === "closed") {
    return { ...event, message: safeText(event.message) };
  }
  return event;
}

function jsonSafe(value: unknown): unknown {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "bigint") {
    return value.toString();
  }
  if (value instanceof Uint8Array) {
    return { _bytes: value.byteLength };
  }
  if (Array.isArray(value)) {
    return value.map(item => jsonSafe(item));
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      out[key] = jsonSafe(child);
    }
    return out;
  }
  if (typeof value === "number" && !Number.isFinite(value)) {
    return null;
  }
  return value;
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}

export const liveVoltage = new LiveVoltage();
