import { isDebugEnabled } from "./debug";
import { fetchUpstream } from "./upstream";
import { apiOrigin } from "./utils";

export interface AccountRead {
  name: string;
  url: string;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

function asText(value: unknown): string | null {
  if (typeof value === "string" && value.trim() !== "") {
    return value;
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }
  return null;
}

/**
 * Account-scoped swagger GETs that can be filled from USER_ID and the user
 * document. Fleet, admin, export, and open-ended date-range routes are left
 * to GET /upstream so a debug poll does not download them on its own.
 */
export function accountReadUrls(user: unknown): AccountRead[] {
  const userId = process.env.USER_ID ?? "";
  if (!userId) {
    return [];
  }
  const origin = apiOrigin();
  const root = asRecord(user);
  const serials: string[] = [];
  const siteIds: string[] = [];
  const seenSerial = new Set<string>();
  const seenSite = new Set<string>();

  const addSerial = (value: unknown) => {
    const serial = asText(value);
    if (!serial || seenSerial.has(serial)) {
      return;
    }
    seenSerial.add(serial);
    serials.push(serial);
  };
  const addSite = (value: unknown) => {
    const id = asText(value);
    if (!id || seenSite.has(id)) {
      return;
    }
    seenSite.add(id);
    siteIds.push(id);
  };

  for (const device of Array.isArray(root?.devices) ? root.devices : []) {
    const row = asRecord(device);
    if (!row) continue;
    addSerial(row.serialNumber);
    addSite(row.siteId);
  }
  for (const site of Array.isArray(root?.sites) ? root.sites : []) {
    const row = asRecord(site);
    if (!row) continue;
    addSite(row.id);
  }

  const today = new Date().toISOString().slice(0, 10);
  const year = today.slice(0, 4);
  const month = today.slice(5, 7);
  const reads: AccountRead[] = [];
  const add = (path: string, query?: Record<string, string>) => {
    const qs =
      query && Object.keys(query).length > 0
        ? `?${new URLSearchParams(query).toString()}`
        : "";
    reads.push({ name: `${path}${qs}`, url: `${origin}${path}${qs}` });
  };

  const uid = encodeURIComponent(userId);
  add(`/api/v1/Users/${uid}/conditions`);
  add(`/api/v1/Users/${uid}/roles`);
  add(`/api/v1/Notifications/history/${uid}`);
  add(`/api/v1/Notifications/badgeCount/${uid}`);
  add(`/api/v1/Billing/subscriptions/${uid}`);
  add("/api/v1/Sites", { userId });

  for (const serial of serials) {
    const s = encodeURIComponent(serial);
    add(`/api/v1/Devices/${s}`, { userId });
    add(`/api/v1/Devices/${s}/GetCircuitName/owner/${uid}`);
    add("/api/v1/Devices/installHistory", { serialNumber: serial, userId });
    add(`/api/v1/Devices/${s}/powerQuality`, { userId, localDate: today });
    add(`/api/v1/Devices/${s}/powerQualitySummary`, { userId, year, month });
    add(`/api/v1/Devices/${s}/voltage`, { userId, localDate: today });
    add(`/api/v2/Devices/${s}/voltage`, { userId, localDate: today });
    add(`/api/v1/Devices/${s}/voltage/dailySummary`, { userId });
    add(`/api/v1/Devices/${s}/qualityMetrics`);
    add(`/api/v1/Devices/${s}/systemMetrics`, { daysOfHistory: "1" });
    add(`/api/v1/Devices/${s}/version`);
    add(`/api/v1/Devices/${s}/reviewStatus`, { historyLimit: "5" });
    add(`/api/v1/Devices/${s}/fireAlgorithmOutput`, { numDays: "1" });
    add(`/api/v1/Efh/status/${s}`, { limit: "20" });
    add("/api/v1/Efh/status/latest", { serialNumber: serial });
    add(`/api/v1/Efh/notificationToggle/${s}`);
    add(`/api/v1/Events/${s}`, { userId, localDate: today });
    add(`/api/v1/Events/Notifications/${s}`, { userId });
    add(`/api/v1/FrozenPipe/${s}`);
    add(`/api/v1/FrozenPipe/${s}/currentHistory`);
    add(`/api/v1/FrozenPipe/${s}/monitorData`);
    add(`/api/v1/Notifications/latest/${s}`);
    add(`/api/v1/Sites/Device/${s}`);
  }

  for (const siteId of siteIds) {
    const site = encodeURIComponent(siteId);
    add(`/api/v1/Devices/site/${site}`);
    add(`/api/v1/Sites/${site}`);
    add(`/api/v1/Sites/${site}/UtilityProviderSuggestions`);
    add(`/api/v1/Ufh/status/${site}`, { limit: "20" });
    add("/api/v1/Ufh/status/latest", { siteId });
    add(`/api/v1/Ufh/notificationToggle/${site}`);
    add(`/api/v1/Ufh/engagement/current/${uid}/${site}`);
  }

  return reads;
}

let accountReads: Promise<void> | null = null;

/**
 * Debug-only swagger reads. They start after GET / has built the Home
 * Assistant payload, so a slow extra read does not hold that response.
 * A batch already in flight is left to finish; the next poll does not
 * stack another one on top of it.
 */
export function scheduleAccountReads(user: unknown): void {
  if (!isDebugEnabled() || accountReads) {
    return;
  }
  accountReads = fetchAccountReads(user)
    .catch(() => undefined)
    .finally(() => {
      accountReads = null;
    });
}

export async function fetchAccountReads(user: unknown): Promise<void> {
  if (!isDebugEnabled()) {
    return;
  }
  const reads = accountReadUrls(user);
  let index = 0;
  const workers = Array.from(
    { length: Math.min(5, reads.length) },
    async () => {
      for (;;) {
        const current = index;
        index += 1;
        if (current >= reads.length) {
          return;
        }
        const read = reads[current];
        try {
          await fetchUpstream(read.name, read.url, { timeoutMs: 15000 });
        } catch {
          // A down connection is already logged. Keep going so one miss
          // does not hide the rest of the account.
        }
      }
    }
  );
  await Promise.all(workers);
}
