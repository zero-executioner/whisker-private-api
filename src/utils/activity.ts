/**
 * In-memory troubleshooting trace.
 *
 * Two bounded rings: requests that reached this process, and calls this
 * process made to api.wskr.io. Nothing is written to disk. Secrets are
 * redacted before they are stored. The rings exist whether or not DEBUG
 * is on; DEBUG still controls stdout logging and GET /debug/raw.
 */

import { NextFunction, Request, Response } from "express";
import { readFileSync } from "fs";
import { join } from "path";
import {
  configuredSecrets,
  isDebugEnabled,
  maskApiKey,
  redact,
  redactString,
} from "./debug";

/** Shared by the user document and the voltage history call on GET /. */
export const HOME_ASSISTANT_BUDGET_MS = 8000;

const INCOMING_LIMIT = 40;
const UPSTREAM_LIMIT = 80;
const MAX_BODY_CHARS = 16000;

export interface IncomingTrace {
  id: number;
  at: string;
  ip: string;
  method: string;
  path: string;
  status: number;
  durationMs: number;
  body: unknown;
}

export interface UpstreamTrace {
  id: number;
  at: string;
  name: string;
  method: string;
  url: string;
  status: number;
  durationMs: number;
  error: string | null;
  body: unknown;
}

export interface ServiceError {
  at: string;
  source: string;
  message: string;
}

export interface HomeAssistantTrace {
  at: string;
  status: number;
  durationMs: number;
  body: unknown;
}

const startedAtMs = Date.now();
let seq = 0;
let lastError: ServiceError | null = null;
let lastHomeAssistant: HomeAssistantTrace | null = null;
const incoming: IncomingTrace[] = [];
const upstream: UpstreamTrace[] = [];

const version = readVersion();
const commit = readCommit();

export function isUiEnabled(): boolean {
  const value = (process.env.UI_ENABLED ?? "").trim().toLowerCase();
  return !(
    value === "false" ||
    value === "0" ||
    value === "no" ||
    value === "off"
  );
}

export function noteError(source: string, message: string): void {
  lastError = {
    at: new Date().toISOString(),
    source,
    message: redactString(message, configuredSecrets()),
  };
}

/** A clean GET / replaces the banner. The tables keep the older failures. */
export function clearError(): void {
  lastError = null;
}

export function recordUpstream(entry: {
  name: string;
  method: string;
  url: string;
  status: number;
  durationMs: number;
  error: string | null;
  body: unknown;
}): void {
  const secrets = configuredSecrets();
  push(upstream, {
    id: nextId(),
    at: new Date().toISOString(),
    name: redactString(entry.name, secrets),
    method: entry.method,
    url: redactString(entry.url, secrets),
    status: entry.status,
    durationMs: entry.durationMs,
    error: entry.error ? redactString(entry.error, secrets) : null,
    body: presentBody(entry.body),
  }, UPSTREAM_LIMIT);
}

export function activitySnapshot(): {
  health: {
    startedAt: string;
    uptimeSeconds: number;
    version: string;
    commit: string | null;
    userIdSet: boolean;
    apiKeySet: boolean;
    apiKeyMasked: string;
    debug: boolean;
    homeAssistantBudgetMs: number;
  };
  limits: { incoming: number; upstream: number };
  lastError: ServiceError | null;
  homeAssistant: HomeAssistantTrace | null;
  incoming: IncomingTrace[];
  upstream: UpstreamTrace[];
} {
  const apiKey = process.env.API_KEY ?? "";
  const userId = (process.env.USER_ID ?? "").trim();
  return {
    health: {
      startedAt: new Date(startedAtMs).toISOString(),
      uptimeSeconds: Math.floor((Date.now() - startedAtMs) / 1000),
      version,
      commit,
      userIdSet: userId.length > 0,
      apiKeySet: apiKey.trim().length > 0,
      apiKeyMasked: maskApiKey(apiKey),
      debug: isDebugEnabled(),
      homeAssistantBudgetMs: HOME_ASSISTANT_BUDGET_MS,
    },
    limits: { incoming: INCOMING_LIMIT, upstream: UPSTREAM_LIMIT },
    lastError,
    homeAssistant: lastHomeAssistant,
    incoming: [...incoming].reverse(),
    upstream: [...upstream].reverse(),
  };
}

/**
 * Record completed responses. Polls of the troubleshooting page are left
 * out so a Home Assistant GET / is not pushed off the end of the ring.
 */
export function traceIncoming(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (
    req.path === "/favicon.ico" ||
    req.path === "/ui" ||
    req.path.startsWith("/ui/")
  ) {
    next();
    return;
  }

  const arrived = new Date().toISOString();
  const started = Date.now();
  let captured: unknown;
  const original = res.json.bind(res);
  res.json = (body?: any) => {
    captured = body;
    return original(body);
  };

  res.on("finish", () => {
    const path = redactString(req.originalUrl || req.path || "/", configuredSecrets());
    const record: IncomingTrace = {
      id: nextId(),
      at: arrived,
      ip: clientAddress(req),
      method: req.method,
      path,
      status: res.statusCode,
      durationMs: Date.now() - started,
      body: presentBody(captured === undefined ? null : captured),
    };
    push(incoming, record, INCOMING_LIMIT);
    if (req.method === "GET" && (req.path === "/" || req.path === "")) {
      lastHomeAssistant = {
        at: record.at,
        status: record.status,
        durationMs: record.durationMs,
        body: record.body,
      };
    }
  });

  next();
}

function presentBody(value: unknown): unknown {
  const safe = redact(value);
  if (typeof safe === "string") {
    return clip(safe);
  }
  let text: string;
  try {
    text = JSON.stringify(safe);
  } catch {
    return "[unserializable body]";
  }
  if (text.length <= MAX_BODY_CHARS) {
    return safe;
  }
  return clip(text);
}

function clip(text: string): string {
  if (text.length <= MAX_BODY_CHARS) {
    return text;
  }
  const omitted = text.length - MAX_BODY_CHARS;
  return `${text.slice(0, MAX_BODY_CHARS)}\n…[truncated ${omitted} characters]`;
}

function clientAddress(req: Request): string {
  const raw = req.socket?.remoteAddress ?? "";
  if (!raw) {
    return "unknown";
  }
  return raw.startsWith("::ffff:") ? raw.slice("::ffff:".length) : raw;
}

function push<T>(ring: T[], item: T, limit: number): void {
  ring.push(item);
  if (ring.length > limit) {
    ring.splice(0, ring.length - limit);
  }
}

function nextId(): number {
  seq += 1;
  return seq;
}

function readVersion(): string {
  try {
    const raw = readFileSync(join(process.cwd(), "package.json"), "utf8");
    const parsed = JSON.parse(raw) as { version?: string };
    return parsed.version && parsed.version.trim() ? parsed.version : "unknown";
  } catch {
    return "unknown";
  }
}

function readCommit(): string | null {
  const fromEnv = (process.env.GIT_COMMIT || process.env.SOURCE_COMMIT || "").trim();
  if (fromEnv) {
    return fromEnv.slice(0, 12);
  }
  try {
    const gitDir = join(process.cwd(), ".git");
    const head = readFileSync(join(gitDir, "HEAD"), "utf8").trim();
    if (!head.startsWith("ref: ")) {
      return /^[0-9a-f]{7,40}$/i.test(head) ? head.slice(0, 12) : null;
    }
    const ref = head.slice("ref: ".length).trim();
    try {
      return readFileSync(join(gitDir, ref), "utf8").trim().slice(0, 12);
    } catch {
      const packed = readFileSync(join(gitDir, "packed-refs"), "utf8");
      const line = packed.split("\n").find(row => row.endsWith(` ${ref}`));
      if (!line) {
        return null;
      }
      const sha = line.trim().split(/\s+/)[0];
      return sha ? sha.slice(0, 12) : null;
    }
  } catch {
    return null;
  }
}
