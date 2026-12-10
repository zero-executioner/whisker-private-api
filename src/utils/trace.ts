/**
 * In-memory troubleshooting trace.
 *
 * Ring buffers only: nothing here is written to disk. Bodies are redacted
 * before they are stored. The Home Assistant payload on GET / is unchanged.
 */

import { execFileSync } from "child_process";
import { readFileSync } from "fs";
import { join } from "path";
import { configuredSecrets, isDebugEnabled, maskApiKey, redact, redactString } from "./debug";

const MAX_INCOMING = 50;
const MAX_UPSTREAM = 50;
const MAX_BODY_CHARS = 48000;

export interface IncomingRecord {
  id: number;
  at: string;
  ip: string;
  method: string;
  path: string;
  status: number;
  durationMs: number;
  body: unknown;
}

export interface UpstreamRecord {
  id: number;
  at: string;
  name: string;
  method: string;
  url: string;
  status: number;
  durationMs: number;
  error?: string;
  body: unknown;
}

export interface LastError {
  at: string;
  source: string;
  message: string;
}

const startedAtMs = Date.now() - Math.round(process.uptime() * 1000);
const incoming: IncomingRecord[] = [];
const upstream: UpstreamRecord[] = [];
const pinned = new Map<string, UpstreamRecord>();
let seq = 0;
let lastError: LastError | null = null;
let lastHomePayload: unknown = null;
let lastHomePayloadAt: string | null = null;

const version = readVersion();
const commit = readCommit();

function readVersion(): string {
  try {
    const raw = readFileSync(join(process.cwd(), "package.json"), "utf8");
    const parsed = JSON.parse(raw) as { version?: unknown };
    return typeof parsed.version === "string" ? parsed.version : "unknown";
  } catch {
    return "unknown";
  }
}

function readCommit(): string | null {
  const fromEnv = (process.env.GIT_COMMIT ?? process.env.SOURCE_COMMIT ?? "").trim();
  if (fromEnv) {
    return fromEnv;
  }
  try {
    const out = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
      cwd: process.cwd(),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return out || null;
  } catch {
    return null;
  }
}

function pushRing<T>(ring: T[], item: T, max: number): void {
  ring.push(item);
  if (ring.length > max) {
    ring.splice(0, ring.length - max);
  }
}

/** Redact, then cap the serialized size so a large upstream body cannot grow the process. */
export function boundBody(value: unknown): unknown {
  const safe = redact(value);
  let text: string;
  try {
    text = typeof safe === "string" ? safe : JSON.stringify(safe);
  } catch {
    return { error: "unserializable body" };
  }
  if (text === undefined) {
    return null;
  }
  if (text.length <= MAX_BODY_CHARS) {
    return safe;
  }
  return {
    _truncated: true,
    chars: text.length,
    preview: text.slice(0, MAX_BODY_CHARS),
  };
}

export function recordIncoming(entry: Omit<IncomingRecord, "id">): void {
  const record: IncomingRecord = {
    id: ++seq,
    ...entry,
    path: redactString(entry.path, configuredSecrets()),
    body: boundBody(entry.body),
  };
  pushRing(incoming, record, MAX_INCOMING);
}

export function recordUpstream(entry: Omit<UpstreamRecord, "id" | "at"> & { at?: string }): UpstreamRecord {
  const record: UpstreamRecord = {
    id: ++seq,
    at: entry.at ?? new Date().toISOString(),
    name: entry.name,
    method: entry.method,
    url: redactString(entry.url, configuredSecrets()),
    status: entry.status,
    durationMs: entry.durationMs,
    ...(entry.error
      ? { error: redactString(entry.error, configuredSecrets()).slice(0, 2000) }
      : {}),
    body: boundBody(entry.body),
  };
  pushRing(upstream, record, MAX_UPSTREAM);
  if (entry.name === "user" || entry.name === "voltage") {
    pinned.set(entry.name, record);
  }
  return record;
}

export function recordError(source: string, message: string): void {
  lastError = {
    at: new Date().toISOString(),
    source,
    message: redactString(message, configuredSecrets()).slice(0, 2000),
  };
}

export function noteHomePayload(body: unknown): void {
  lastHomePayload = boundBody(body);
  lastHomePayloadAt = new Date().toISOString();
}

export function snapshot(): Record<string, unknown> {
  const apiKey = process.env.API_KEY ?? "";
  const userId = process.env.USER_ID ?? "";
  return {
    now: new Date().toISOString(),
    startedAt: new Date(startedAtMs).toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    version,
    commit,
    debug: isDebugEnabled(),
    config: {
      userIdSet: userId.trim().length > 0,
      userId: userId.trim().length > 0 ? userId.trim() : null,
      apiKeySet: apiKey.trim().length > 0,
      apiKeyMasked: maskApiKey(apiKey.trim()),
      apiKeyLength: apiKey.trim().length,
    },
    limits: {
      incoming: MAX_INCOMING,
      upstream: MAX_UPSTREAM,
    },
    lastError,
    lastHomePayload,
    lastHomePayloadAt,
    pinnedUpstream: {
      user: pinned.get("user") ?? null,
      voltage: pinned.get("voltage") ?? null,
    },
    incoming: [...incoming].reverse(),
    upstream: [...upstream].reverse(),
  };
}
