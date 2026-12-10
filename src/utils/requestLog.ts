import { NextFunction, Request, Response } from "express";
import { noteHomePayload, recordIncoming } from "./trace";

const MAX_CAPTURE = 48000;

/**
 * Record requests the process actually answered.
 * UI status polls are skipped so they do not push Home Assistant's GET /
 * out of the ring. Bodies are capped and redacted by the trace.
 */
export function requestLog(req: Request, res: Response, next: NextFunction): void {
  if (
    req.path === "/ui/status" ||
    req.path === "/favicon.ico" ||
    req.path.startsWith("/ui/live")
  ) {
    next();
    return;
  }

  const started = Date.now();
  const chunks: Buffer[] = [];
  let size = 0;
  const push = (chunk: unknown) => {
    if (size >= MAX_CAPTURE) {
      return;
    }
    const buf = toBuffer(chunk);
    if (!buf) {
      return;
    }
    const slice = buf.subarray(0, MAX_CAPTURE - size);
    chunks.push(slice);
    size += slice.length;
  };

  const write = res.write;
  const end = res.end;
  res.write = function (
    this: Response,
    chunk: unknown,
    encoding?: unknown,
    callback?: unknown
  ) {
    push(chunk);
    return write.call(this, chunk as never, encoding as never, callback as never);
  } as typeof res.write;
  res.end = function (
    this: Response,
    chunk?: unknown,
    encoding?: unknown,
    callback?: unknown
  ) {
    if (chunk !== undefined && typeof chunk !== "function") {
      push(chunk);
    }
    return end.call(this, chunk as never, encoding as never, callback as never);
  } as typeof res.end;

  res.on("finish", () => {
    const body = decodeBody(Buffer.concat(chunks));
    recordIncoming({
      at: new Date().toISOString(),
      ip: req.socket.remoteAddress ?? "",
      method: req.method,
      path: req.originalUrl || req.path,
      status: res.statusCode,
      durationMs: Date.now() - started,
      body,
    });
    if (req.method === "GET" && req.path === "/" && res.statusCode === 200) {
      noteHomePayload(body);
    }
  });

  next();
}

function toBuffer(chunk: unknown): Buffer | null {
  if (typeof chunk === "string") {
    return Buffer.from(chunk);
  }
  if (Buffer.isBuffer(chunk)) {
    return chunk;
  }
  if (chunk instanceof Uint8Array) {
    return Buffer.from(chunk);
  }
  return null;
}

function decodeBody(buf: Buffer): unknown {
  if (buf.length === 0) {
    return null;
  }
  const text = buf.toString("utf8");
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}
