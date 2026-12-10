import fetch, { Response } from "node-fetch";
import { recordUpstream } from "./activity";
import {
  configuredSecrets,
  isDebugEnabled,
  maskApiKey,
  redact,
  redactString,
} from "./debug";
import { recordUpstream } from "./trace";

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
  durationMs: number;
  /** Set when the response body was not JSON. `body` is then undefined. */
  parseError?: string;
}

export interface FetchUpstreamOptions {
  /** Abort the attempt after this many milliseconds. */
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
 * Debug logging and the /debug/raw cache run only while debug mode is on.
 * Every call is also stored, redacted, in the in-memory troubleshooting trace.
 * Network failures and timeouts throw. An unreadable body is returned as
 * `parseError` together with the HTTP status. The parsed body is unmodified.
 */
export async function fetchUpstream(
  name: string,
  url: string,
  options: FetchUpstreamOptions = {}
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
  const timer =
    timeoutMs && timeoutMs > 0
      ? setTimeout(() => controller.abort(), timeoutMs)
      : undefined;

  try {
    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers: {
          "x-wl-api-key": apiKey,
        },
        signal: controller.signal,
      });
    } catch (err) {
      const durationMs = Date.now() - started;
      const aborted = controller.signal.aborted || isAbortError(err);
      const message = aborted
        ? `${method} ${url} timed out after ${timeoutMs}ms`
        : err instanceof Error
          ? err.message
          : String(err);
      const safeUrl = redactString(url, configuredSecrets());
      const safeMessage = redactString(message, configuredSecrets());
      recordUpstream({
        name,
        method,
        url: safeUrl,
        status: 0,
        durationMs,
        error: safeMessage,
        body: { error: safeMessage },
      });
      if (debug) {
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
      if (aborted) {
        throw new Error(safeMessage);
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

    const secrets = configuredSecrets();
    const safeUrl = redactString(url, secrets);
    const safeBody = parseError
      ? text.length === 0
        ? "(empty body)"
        : redactString(truncate(text), secrets)
      : redact(body, secrets);
    const httpError =
      response.status < 200 || response.status >= 300
        ? `HTTP ${response.status}`
        : undefined;
    recordUpstream({
      name,
      method,
      url: safeUrl,
      status: response.status,
      durationMs,
      ...(parseError || httpError ? { error: parseError ?? httpError } : {}),
      body: safeBody,
    });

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
}

/**
 * GET a Whisker URL and return the parsed JSON body.
 * Invalid JSON throws SyntaxError with the JSON.parse message, matching the
 * previous res.json() failure the Home Assistant route already returned.
 * HTTP status is not checked here; callers decide what a non-2xx body means.
 */
export async function fetchUpstreamJson(
  name: string,
  url: string,
  options?: FetchUpstreamOptions
): Promise<unknown> {
  const result = await fetchUpstream(name, url, options);
  if (result.parseError) {
    throw new SyntaxError(result.parseError);
  }
  return result.body;
}

function isAbortError(err: unknown): boolean {
  return (
    !!err &&
    typeof err === "object" &&
    "name" in err &&
    (err as { name?: string }).name === "AbortError"
  );
}

function truncate(text: string): string {
  const max = 4000;
  if (text.length <= max) {
    return text;
  }
  return `${text.slice(0, max)}\n…[truncated ${text.length - max} characters of non-JSON body]`;
}
