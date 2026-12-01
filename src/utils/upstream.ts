import fetch, { Response } from "node-fetch";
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
  parseError?: string;
}

const latest = new Map<string, UpstreamCapture>();
let logTail: Promise<void> = Promise.resolve();
let pollTail: Promise<void> = Promise.resolve();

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

function remember(capture: UpstreamCapture): void {
  latest.set(capture.name, capture);
}

export interface UpstreamResult {
  status: number;
  body: unknown;
  /** Set when the response body was not JSON. `body` is then undefined. */
  parseError?: Error;
}

/**
 * GET a Whisker URL.
 * Debug logging and the /debug/raw cache run only while debug mode is on.
 * Network failures throw. An unreadable body is returned as `parseError`
 * together with the HTTP status, so callers can tell a 400 from a transport
 * error. The parsed body is unmodified.
 */
export async function fetchUpstream(
  name: string,
  url: string
): Promise<UpstreamResult> {
  const method = "GET";
  const apiKey = process.env.API_KEY ? process.env.API_KEY : "";
  const debug = isDebugEnabled();
  if (!debug) {
    clearDebugCaptures();
  }
  const started = Date.now();

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        "x-wl-api-key": apiKey,
      },
    });
  } catch (err) {
    const durationMs = Date.now() - started;
    const message = err instanceof Error ? err.message : String(err);
    if (debug) {
      const safeUrl = redactString(url, configuredSecrets());
      const safeMessage = redactString(message, configuredSecrets());
      await withLogLock(() => {
        console.log(
          `[DEBUG] upstream ${method} ${safeUrl} failed after ${durationMs}ms; x-wl-api-key=${maskApiKey(
            apiKey
          )}: ${safeMessage}`
        );
        remember({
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
    throw err;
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

  if (debug) {
    const secrets = configuredSecrets();
    const safeUrl = redactString(url, secrets);
    const safeBody = parseError
      ? text.length === 0
        ? "(empty body)"
        : redactString(truncate(text), secrets)
      : redact(body, secrets);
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
      remember({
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
  url: string
): Promise<unknown> {
  const result = await fetchUpstream(name, url);
  if (result.parseError) {
    throw new SyntaxError(result.parseError);
  }
  return result.body;
}

function truncate(text: string): string {
  const max = 4000;
  if (text.length <= max) {
    return text;
  }
  return `${text.slice(0, max)}\n…[truncated ${text.length - max} characters of non-JSON body]`;
}
