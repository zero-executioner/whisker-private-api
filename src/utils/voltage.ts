/**
 * Voltage for GET /.
 *
 * Primary source is the swagger history route
 * GET /api/v1/Devices/{serialNumber}/voltage, which returns VoltageDatum
 * rows `{ v, t }` for a local day. `voltage` is the latest sample.
 * `voltage_high`, `voltage_low`, and `voltage_average` summarize that day.
 *
 * Fallback is Device.qualityMetric (averageVoltage, highVoltage, lowVoltage)
 * when the user document actually includes it. Live user payloads often omit
 * that object; the history route is what this service calls.
 *
 * The live in-app gauge is the SignalR hub wss://signalr.api.wskr.io/dataHub.
 * This module does not open that socket. `voltage_at` is the age of whatever
 * sample was available.
 */

export type VoltageSource = "devices/voltage" | "qualityMetric";

export interface VoltageFields {
  voltage: number | null;
  voltage_at: string | null;
  voltage_high: number | null;
  voltage_low: number | null;
  voltage_average: number | null;
  voltage_source: VoltageSource | null;
}

const EMPTY_VOLTAGE: VoltageFields = {
  voltage: null,
  voltage_at: null,
  voltage_high: null,
  voltage_low: null,
  voltage_average: null,
  voltage_source: null,
};

export function emptyVoltageFields(): VoltageFields {
  return { ...EMPTY_VOLTAGE };
}

/** Midnight at the start of `now`'s calendar day in `timeZone`, as local date-time. */
export function localMidnight(timeZone: unknown, now = new Date()): string {
  const zone =
    typeof timeZone === "string" && timeZone.trim() ? timeZone.trim() : "UTC";
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);
    const year = parts.find(part => part.type === "year")?.value;
    const month = parts.find(part => part.type === "month")?.value;
    const day = parts.find(part => part.type === "day")?.value;
    if (year && month && day) {
      return `${year}-${month}-${day}T00:00:00`;
    }
  } catch {
    // An unrecognized time zone name falls through to the UTC calendar day.
  }
  return `${now.toISOString().slice(0, 10)}T00:00:00`;
}

export function deviceSerial(device: unknown): string {
  const record = asRecord(device);
  const serial = record?.serialNumber;
  return typeof serial === "string" ? serial : "";
}

/** History URL. Omit `localDate` to let the service apply its own default day. */
export function voltageHistoryUrl(
  apiBase: string,
  serial: string,
  userId: string,
  localDate?: string
): string {
  const url = new URL(
    `${apiBase.replace(/\/$/, "")}/Devices/${encodeURIComponent(serial)}/voltage`
  );
  url.searchParams.set("userId", userId);
  if (localDate) {
    url.searchParams.set("localDate", localDate);
  }
  return url.toString();
}

/**
 * Prefer a non-empty history series. Otherwise use qualityMetric on the device.
 * `seriesBody` is ignored unless it is an array of `{ v, t }`.
 */
export function voltageFieldsFrom(
  device: unknown,
  seriesBody: unknown
): VoltageFields {
  const samples = parseSeries(seriesBody);
  if (samples.length > 0) {
    return fromSeries(samples);
  }
  return fromMetric(device) ?? emptyVoltageFields();
}

interface Sample {
  v: number;
  t: string;
}

function parseSeries(body: unknown): Sample[] {
  if (!Array.isArray(body)) {
    return [];
  }
  const samples: Sample[] = [];
  for (const item of body) {
    const record = asRecord(item);
    if (!record) {
      continue;
    }
    const v = finiteNumber(record.v);
    if (v === null || typeof record.t !== "string" || record.t.length === 0) {
      continue;
    }
    samples.push({ v, t: record.t });
  }
  samples.sort((a, b) => compareTime(a.t, b.t));
  return samples;
}

function fromSeries(samples: Sample[]): VoltageFields {
  let high = -Infinity;
  let low = Infinity;
  let sum = 0;
  for (const sample of samples) {
    if (sample.v > high) {
      high = sample.v;
    }
    if (sample.v < low) {
      low = sample.v;
    }
    sum += sample.v;
  }
  const latest = samples[samples.length - 1];
  return {
    voltage: latest.v,
    voltage_at: latest.t,
    voltage_high: high,
    voltage_low: low,
    voltage_average: Math.round((sum / samples.length) * 1000) / 1000,
    voltage_source: "devices/voltage",
  };
}

function fromMetric(device: unknown): VoltageFields | null {
  const metric = asRecord(asRecord(device)?.qualityMetric);
  if (!metric) {
    return null;
  }
  const average = finiteNumber(metric.averageVoltage);
  const high = finiteNumber(metric.highVoltage);
  const low = finiteNumber(metric.lowVoltage);
  if (average === null && high === null && low === null) {
    return null;
  }
  return {
    voltage: average ?? high ?? low,
    voltage_at:
      typeof metric.timestampUtc === "string" ? metric.timestampUtc : null,
    voltage_high: high,
    voltage_low: low,
    voltage_average: average,
    voltage_source: "qualityMetric",
  };
}

function compareTime(a: string, b: string): number {
  const aMs = Date.parse(a);
  const bMs = Date.parse(b);
  if (!Number.isNaN(aMs) && !Number.isNaN(bMs) && aMs !== bMs) {
    return aMs - bMs;
  }
  if (a < b) {
    return -1;
  }
  if (a > b) {
    return 1;
  }
  return 0;
}

function finiteNumber(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return null;
  }
  return value;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}
