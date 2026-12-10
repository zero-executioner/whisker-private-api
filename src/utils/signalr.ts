/**
 * SignalR MessagePack framing for the Whisker data hub.
 *
 * The public Ting clients (ha-whisker-ting) speak this dialect:
 * a text handshake `{"protocol":"messagepack","version":1"}` ended by 0x1e,
 * then length-prefixed MessagePack hub messages. Invocations are six fields:
 * [1, headers, invocationId, target, arguments, streamIds].
 * Live samples arrive as an invocation whose target is updateComboBinaryData.
 * The arguments may wrap the sample in a nested MessagePack blob.
 */

import { decode, encode } from "@msgpack/msgpack";

export const HANDSHAKE = '{"protocol":"messagepack","version":1}\x1e';
export const VOLTAGE_TARGET = "updatecombobinarydata";

const MAX_LENGTH_PREFIX_BYTES = 5;

export function encodeVarint(value: number): Uint8Array {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error("SignalR length must be a non-negative integer");
  }
  const out: number[] = [];
  let n = value;
  while (n >= 0x80) {
    out.push((n & 0x7f) | 0x80);
    n = Math.floor(n / 128);
  }
  out.push(n);
  return Uint8Array.from(out);
}

export function frameMessage(payload: unknown): Buffer {
  const body = Buffer.from(encode(payload));
  return Buffer.concat([Buffer.from(encodeVarint(body.length)), body]);
}

/** SignalR Invocation, including the empty stream-id list the hub requires. */
export function encodeInvocation(
  invocationId: string,
  target: string,
  args: unknown[]
): Buffer {
  return frameMessage([1, {}, invocationId, target, args, []]);
}

export function encodePing(): Buffer {
  return frameMessage([6]);
}

export function splitFrames(data: Uint8Array): Uint8Array[] {
  const frames: Uint8Array[] = [];
  let offset = 0;
  while (offset < data.length) {
    let length = 0;
    let shift = 0;
    let consumed = 0;
    for (; consumed < MAX_LENGTH_PREFIX_BYTES; consumed++) {
      if (offset >= data.length) {
        throw new Error("incomplete SignalR length prefix");
      }
      const part = data[offset];
      offset += 1;
      length |= (part & 0x7f) << shift;
      if ((part & 0x80) === 0) {
        break;
      }
      shift += 7;
    }
    if (consumed === MAX_LENGTH_PREFIX_BYTES) {
      throw new Error("SignalR length prefix exceeds five bytes");
    }
    const end = offset + length;
    if (end > data.length) {
      throw new Error(
        `incomplete SignalR frame: declared=${length}, available=${data.length - offset}`
      );
    }
    frames.push(data.subarray(offset, end));
    offset = end;
  }
  return frames;
}

export function decodeFrame(body: Uint8Array): unknown {
  return decode(body);
}

export interface VoltageSample {
  voltage: number;
  voltageHi: number | null;
  voltageLo: number | null;
  dataTimeUtc: string | null;
  payload: Record<string, unknown>;
}

/**
 * Pull a ComboBinaryData sample out of one decoded hub message.
 * Returns null when the message is not an updateComboBinaryData invocation.
 */
export function extractVoltage(message: unknown): VoltageSample | null {
  if (!Array.isArray(message) || message.length < 5 || message[0] !== 1) {
    return null;
  }
  const target = message[3];
  if (typeof target !== "string" || target.toLowerCase() !== VOLTAGE_TARGET) {
    return null;
  }
  const payload = findVoltagePayload(message[4], 0);
  if (!payload) {
    return null;
  }
  const voltage = finite(payload.Voltage ?? payload.voltage);
  if (voltage === null) {
    return null;
  }
  return {
    voltage,
    voltageHi: finite(payload.VoltageHi ?? payload.voltageHi),
    voltageLo: finite(payload.VoltageLo ?? payload.voltageLo),
    dataTimeUtc: timeValue(payload.DataTimeUtc ?? payload.dataTimeUtc),
    payload,
  };
}

/** Completion error text, when this message is a failed invocation result. */
export function completionError(message: unknown): string | null {
  if (!Array.isArray(message) || message[0] !== 3 || message.length < 5) {
    return null;
  }
  if (message[3] !== 1) {
    return null;
  }
  return message[4] == null ? "subscription rejected" : String(message[4]);
}

export function closeError(message: unknown): string | null {
  if (!Array.isArray(message) || message[0] !== 7) {
    return null;
  }
  if (message[1] == null || message[1] === "") {
    return "hub closed the connection";
  }
  return String(message[1]);
}

function findVoltagePayload(
  value: unknown,
  depth: number
): Record<string, unknown> | null {
  if (depth > 6 || value == null) {
    return null;
  }
  if (value instanceof Uint8Array) {
    try {
      return findVoltagePayload(decode(value), depth + 1);
    } catch {
      return null;
    }
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findVoltagePayload(item, depth + 1);
      if (found) {
        return found;
      }
    }
    return null;
  }
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    if ("Voltage" in record || "voltage" in record) {
      return record;
    }
    for (const child of Object.values(record)) {
      const found = findVoltagePayload(child, depth + 1);
      if (found) {
        return found;
      }
    }
  }
  return null;
}

function finite(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return null;
  }
  return value;
}

function timeValue(value: unknown): string | null {
  if (typeof value === "string" && value.length > 0) {
    return value;
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }
  return null;
}
