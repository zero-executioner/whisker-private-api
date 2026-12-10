import fetch, { Response } from "node-fetch";
import { recordUpstream } from "./activity";
import {
  configuredSecrets,
  isDebugEnabled,
  maskApiKey,
  redact,
  redactString,
} from "./debug";

export interface UpstreamCapture {
  name: string;
  method: string;
  url: string;
  status: number;
  durationMs: number;
  fetchedAt: string;
  body: unknown;
}

export interface UpstreamResult {
  status: number;
  body: unknown;
  /** Set when the response body was not JSON. `body` is then undefined. */
  parseError?: string;
}

export interface FetchOptions {
  /** Abort the call after this many milliseconds. Omit to wait for the peer. */
  timeoutMs?: number;
}

const latest = new Map<string, UpstreamCapture>();
let logTail: Promise<void> = Promise.resolve();
let pollTail: Promise<void> = Promise.resolve();
let captureEpoch = 0;

const TRACE_CHARS = 12000;

function getLatestCaptures(): UpstreamCapture[] {
  return [...latest.values()];
}

/** Latest redacted payloads, or null when debug mode is off. */
export function getDebugPayloads(): UpstreamCapture[] | null {
  if (!isDebugEnabled()) {
    clearDebugCaptures();
    return null;
  }
  return getLatestCaptures();
}

export function clearDebugCaptures(): void {
  latest.clear();
  captureEpoch += 1;
}

/** One debug refresh at a time, so a poll and /debug/raw do not clear each other. */
export async function withDebugPoll<T>(work: () => Promise<T>): Promise<T> {
  let release: () => void = () => undefined;
  const gate = new Promise<void>(resolve => {
    release = resolve;
  });
  const previous = pollTail;
  pollTail = gate;
  await previous;
  try {
    return await work();
  } finally {
    release();
  }
}

/** Keep multi-line debug logs from overlapping when several reads run at once. */
async function withLogLock(work: () => void): Promise<void> {
  let release: () => void = () => undefined;
  const gate = new Promise<void>(resolve => {
    release = resolve;
  });
  const previous = logTail;
  logTail = gate;
  await previous;
  try {
    work();
  } finally {
    release();
  }
}

function remember(epoch: number, capture: UpstreamCapture): void {
  if (epoch !== captureEpoch) {
    return;
  }
  latest.set(capture.name, capture);
}

/**
 * GET a Whisker URL.
 * The troubleshooting trace records every call. Debug logging and the
 * /debug/raw cache run only while debug mode is on.
 * Network failures throw. An unreadable body is returned as `parseError`
 * together with the HTTP status, so callers can tell a 400 from a transport
 * error. The parsed body is unmodified.
 */
export async function fetchUpstream(
  name: string,
  url: string,
  options: FetchOptions = {}
): Promise<UpstreamResult> {
  const method = "GET";
  const apiKey = process.env.API_KEY ? process.env.API_KEY : "";
  const debug = isDebugEnabled();
  if (!debug) {
    clearDebugCaptures();
  }
  const epoch = captureEpoch;
  const started = Date.now();
  const timeoutMs = options.timeoutMs;
  const controller = new AbortController();
  let timedOut = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  if (timeoutMs !== undefined) {
    timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, Math.max(1, timeoutMs));
    timer.unref?.();
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        "x-wl-api-key": apiKey,
      },
      signal: timeoutMs !== undefined ? controller.signal : undefined,
    });
  } catch (err) {
    const durationMs = Date.now() - started;
    const raw = err instanceof Error ? err.message : String(err);
    const message = timedOut ? `timed out after ${durationMs}ms` : raw;
    const secrets = configuredSecrets();
    const safeUrl = redactString(url, secrets);
    const safeMessage = redactString(message, secrets);
    if (debug) {
      await withLogLock(() => {
        console.log(
          `[DEBUG] upstream ${method} ${safeUrl} failed after ${durationMs}ms; x-wl-api-key=${maskApiKey(
            apiKey
          )}: ${safeMessage}`
        );
        remember(epoch, {
          name,
          method,
          url: safeUrl,
          status: 0,
          durationMs,
          fetchedAt: new Date().toISOString(),
          body: { error: safeMessage },
        });
      });
    }
    recordUpstream({
      name,
      method,
      url: safeUrl,
      status: 0,
      durationMs,
      error: safeMessage,
      body: { error: safeMessage },
    });
    throw timedOut ? new Error(message) : err;
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }

  const durationMs = Date.now() - started;
  const text = await response.text();
  let body: unknown;
  let parseError: string | undefined;
  try {
    body = JSON.parse(text) as unknown;
  } catch (err) {
    parseError = err instanceof Error ? err.message : String(err);
  }

  const secrets = configuredSecrets();
  const safeUrl = redactString(url, secrets);
  const safeBody = traceBody(text, body, parseError, secrets);
  const error = parseError
    ? parseError
    : response.status >= 400
      ? `HTTP ${response.status}`
      : null;

  if (debug) {
    await withLogLock(() => {
      console.log(
        `[DEBUG] upstream ${method} ${safeUrl} -> ${response.status} in ${durationMs}ms; x-wl-api-key=${maskApiKey(
          apiKey
        )}`
      );
      console.log(
        `[DEBUG] upstream body (${name}):\n${
          typeof safeBody === "string"
            ? safeBody
            : JSON.stringify(safeBody, null, 2)
        }`
      );
      remember(epoch, {
        name,
        method,
        url: safeUrl,
        status: response.status,
        durationMs,
        fetchedAt: new Date().toISOString(),
        body: safeBody,
      });
    });
  }

  recordUpstream({
    name,
    method,
    url: safeUrl,
    status: response.status,
    durationMs,
    error,
    body: safeBody,
  });

  if (parseError) {
    return { status: response.status, body: undefined, parseError };
  }
  return { status: response.status, body };
}

/**
 * GET a Whisker URL and return the parsed JSON body.
 * Invalid JSON throws SyntaxError with the JSON.parse message, matching the
 * previous res.json() failure the Home Assistant route already returned.
 */
export async function fetchUpstreamJson(
  name: string,
  url: string,
  options?: FetchOptions
): Promise<unknown> {
  const result = await fetchUpstream(name, url, options);
  if (result.parseError) {
    throw new SyntaxError(result.parseError);
  }
  return result.body;
}

function traceBody(
  text: string,
  body: unknown,
  parseError: string | undefined,
  secrets: string[]
): unknown {
  if (parseError) {
    if (text.length === 0) {
      return "(empty body)";
    }
    return redactString(truncate(text, TRACE_CHARS), secrets);
  }
  if (text.length > TRACE_CHARS) {
    const preview = redactString(text.slice(0, TRACE_CHARS), secrets);
    return `${preview}\n…[truncated ${text.length - TRACE_CHARS} characters]`;
  }
  return redact(body, secrets);
}

function truncate(text: string, max: number): string {
  if (text.length <= max) {
    return text;
  }
  return `${text.slice(0, max)}\n…[truncated ${text.length - max} characters of non-JSON body]`;
}
