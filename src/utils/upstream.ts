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

const latest = new Map<string, UpstreamCapture>();

function getLatestCaptures(): UpstreamCapture[] {
  return [...latest.values()];
}

/** Latest redacted payloads, or null when debug mode is off. */
export function getDebugPayloads(): UpstreamCapture[] | null {
  if (!isDebugEnabled()) {
    clearLatestCaptures();
    return null;
  }
  return getLatestCaptures();
}

function clearLatestCaptures(): void {
  latest.clear();
}

function logDebug(line: string): void {
  console.log(`[DEBUG] ${line}`);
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
    clearLatestCaptures();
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
      logDebug(
        `upstream ${method} ${safeUrl} failed after ${durationMs}ms; x-wl-api-key=${maskApiKey(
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
    }
    throw err;
  }

  const durationMs = Date.now() - started;
  const text = await response.text();
  let body: unknown;
  let parseError: Error | undefined;
  try {
    body = JSON.parse(text) as unknown;
  } catch (err) {
    parseError = err instanceof Error ? err : new Error(String(err));
  }

  if (debug) {
    const secrets = configuredSecrets();
    const safeUrl = redactString(url, secrets);
    const safeBody = parseError
      ? text.length === 0
        ? "(empty body)"
        : redactString(truncate(text), secrets)
      : redact(body, secrets);
    logDebug(
      `upstream ${method} ${safeUrl} -> ${response.status} in ${durationMs}ms; x-wl-api-key=${maskApiKey(
        apiKey
      )}`
    );
    logDebug(
      `upstream body (${name}):\n${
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
  }

  if (parseError) {
    return { status: response.status, body: undefined, parseError };
  }
  return { status: response.status, body };
}

/** GET a Whisker URL and return the parsed JSON body. */
export async function fetchUpstreamJson(
  name: string,
  url: string
): Promise<unknown> {
  const result = await fetchUpstream(name, url);
  if (result.parseError) {
    throw result.parseError;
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
