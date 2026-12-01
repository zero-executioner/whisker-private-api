/**
 * Opt-in debug logging for upstream Whisker responses.
 *
 * Off unless DEBUG is true/1/yes or LOG_LEVEL is debug. Callers must log the
 * value returned by redact(), never the original payload: the user document
 * includes apiKey, and devices include deviceKey.
 */

const SECRET_FIELD =
  /(api[-_]?key|device[-_]?key\d*|verification[-_]?key|verification[-_]?sid|token|password|secret|authorization|credential)/i;

const REDACTED = "***redacted***";

export function isDebugEnabled(): boolean {
  const debug = (process.env.DEBUG ?? "").trim().toLowerCase();
  const level = (process.env.LOG_LEVEL ?? "").trim().toLowerCase();
  return (
    debug === "true" || debug === "1" || debug === "yes" || level === "debug"
  );
}

/** Configured secrets long enough that substring replacement is safe. */
export function configuredSecrets(): string[] {
  const apiKey = process.env.API_KEY ?? "";
  if (apiKey.length >= 8) {
    return [apiKey];
  }
  return [];
}

export function redactString(value: string, secrets: string[]): string {
  let out = value;
  for (const secret of secrets) {
    if (secret && out.includes(secret)) {
      out = out.split(secret).join(REDACTED);
    }
  }
  return out.replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, `Bearer ${REDACTED}`);
}

export function redact(value: unknown, secrets: string[] = configuredSecrets()): unknown {
  if (typeof value === "string") {
    return redactString(value, secrets);
  }
  if (Array.isArray(value)) {
    return value.map(item => redact(item, secrets));
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      if (SECRET_FIELD.test(key)) {
        out[key] = child == null ? child : REDACTED;
      } else {
        out[key] = redact(child, secrets);
      }
    }
    return out;
  }
  return value;
}

export function maskApiKey(apiKey: string): string {
  if (!apiKey) {
    return "(empty)";
  }
  return REDACTED;
}
