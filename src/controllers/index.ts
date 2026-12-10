import express, { Request, Response } from "express";
import { isUiEnabled } from "../ui/gate";
import { uiPage } from "../ui/page";
import { fetchAccountReads } from "../utils/accountReads";
import {
  configuredSecrets,
  isDebugEnabled,
  redact,
  redactString,
} from "../utils/debug";
import { LiveEvent, liveVoltage } from "../utils/liveVoltage";
import { listSwaggerGets, matchSwaggerGet } from "../utils/swagger";
import { recordError, snapshot } from "../utils/trace";
import {
  clearDebugCaptures,
  fetchUpstream,
  fetchUpstreamJson,
  getDebugPayloads,
  UpstreamResult,
  withDebugPoll,
} from "../utils/upstream";
import { apiOrigin, GlobalVars } from "../utils/utils";
import {
  deviceSerial,
  localMidnight,
  voltageFieldsFrom,
  voltageHistoryUrl,
  VoltageFields,
} from "../utils/voltage";

const router = express.Router();

/** Stay under Home Assistant's default 10s REST timeout, including voltage. */
export const HA_RESPONSE_BUDGET_MS = 9000;
const QUERY_TIMEOUT_MS = 20000;
const HA_CLIENT_TIMEOUT_MS = 10000;

interface VoltageAttemptView {
  url: string;
  status: number;
  durationMs: number;
  error?: string;
  body: unknown;
}

function userUrl(): string {
  return `${GlobalVars.api}/Users/${process.env.USER_ID}`;
}

function rejectUi(res: Response): boolean {
  if (isUiEnabled()) {
    return false;
  }
  res.status(404).json({ error: true, message: "Not found" });
  return true;
}

function messageOf(err: unknown): string {
  if (err instanceof Error) {
    return err.message;
  }
  return String(err);
}

function safeMessage(err: unknown): string {
  return redactString(messageOf(err), configuredSecrets());
}

/**
 * Same object Home Assistant receives from GET /.
 * Voltage is best-effort: a failure or a timeout leaves the other fields in place.
 */
async function buildHomePayload(
  fetchAPI: any,
  voltageTimeoutMs: number,
  voltageName = "voltage",
  attempts?: VoltageAttemptView[]
): Promise<Record<string, unknown>> {
  const site = fetchAPI.sites[0];
  const device = fetchAPI.devices[0];
  const voltage = await loadVoltage(
    device,
    site.timeZone,
    voltageTimeoutMs,
    voltageName,
    attempts
  );
  return {
    user_id: fetchAPI.user_id,
    site_id: site.id,
    site_name: site.displayName,
    site_address:
      site.addressLine1 +
      " " +
      (site.addressLine2 ? site.addressLine2 + " " : "") +
      site.city +
      " " +
      site.stateProvince +
      " " +
      site.postalCode,
    site_timezone: site.timeZone,
    device_serial: device.serialNumber,
    device_type: device.type,
    device_learningMode: device.learningMode,
    device_hvacVerified: device.isHvacVerified ? "Yes" : "No",
    group_id: device.group.id,
    group_name: device.group.name,
    group_logo: device.group.logoUrl,
    hazard_powerQualityHazard: site.isPowerQualityHazard ? "Yes" : "No",
    hazard_isFire: device.isFire ? "Yes" : "No",
    hazard_efhStatus: device.fireHazardStatus.efhStatus.status,
    hazard_ufhStatus: device.fireHazardStatus.ufhStatus.status,
    ...voltage,
  };
}

router.get("/", async (_req, res) => {
  const started = Date.now();
  try {
    const user = await fetchUpstream("user", userUrl(), {
      timeoutMs: HA_RESPONSE_BUDGET_MS,
    });
    if (user.parseError) {
      throw new SyntaxError(user.parseError);
    }
    if (user.status < 200 || user.status >= 300) {
      throw new Error(`Whisker user request returned HTTP ${user.status}`);
    }
    const remaining = Math.max(1, HA_RESPONSE_BUDGET_MS - (Date.now() - started));
    const payload = await buildHomePayload(user.body, remaining);
    if (isDebugEnabled()) {
      scheduleAccountReads(user.body);
    }
    return res.json(payload);
  } catch (err) {
    const message = safeMessage(err);
    recordError("GET /", message);
    return res.status(500).json({
      error: true,
      message,
    });
  }
});

let accountReadsActive = false;

/** Debug-only swagger reads. They start after GET / has its payload, so they cannot hold Home Assistant open. */
function scheduleAccountReads(user: unknown): void {
  if (!isDebugEnabled() || accountReadsActive) {
    return;
  }
  accountReadsActive = true;
  void withDebugPoll(async () => {
    try {
      if (isDebugEnabled()) {
        await fetchAccountReads(user);
      }
    } catch (err) {
      recordError("debug-reads", safeMessage(err));
    } finally {
      accountReadsActive = false;
    }
  });
}

router.get("/debug/raw", async (_req, res) => {
  if (!isDebugEnabled()) {
    clearDebugCaptures();
    return res.status(404).json({
      error: true,
      message: "Not found",
    });
  }

  let refreshError: string | undefined;
  try {
    await withDebugPoll(async () => {
      clearDebugCaptures();
      const fetchAPI: any = await fetchUpstreamJson("user", userUrl());
      await fetchAccountReads(fetchAPI);
    });
  } catch (err) {
    refreshError = safeMessage(err);
    recordError("GET /debug/raw", refreshError);
  }

  const payloads = getDebugPayloads() ?? [];
  return res.json({
    debug: true,
    payloads,
    ...(refreshError ? { error: refreshError } : {}),
    ...(payloads.length === 0
      ? {
          message:
            "No upstream response has been captured yet. Check USER_ID and API_KEY, then request GET / or GET /debug/raw again.",
        }
      : {}),
  });
});

router.get("/upstream", (_req, res) => {
  return res.json({
    description:
      "Documented Whisker GET operations from the public swagger. This service does not proxy POST, PUT, PATCH, or DELETE.",
    gets: listSwaggerGets(),
  });
});

router.get("/upstream/*", async (req, res) => {
  const path = req.path.replace(/^\/upstream/, "") || "/";
  const documented = matchSwaggerGet(path);
  if (!documented) {
    return res.status(404).json({
      error: true,
      message: "No documented GET operation matches this path.",
    });
  }

  const query = req.originalUrl.includes("?")
    ? req.originalUrl.slice(req.originalUrl.indexOf("?"))
    : "";
  const url = `${apiOrigin()}${path}${query}`;
  try {
    const result = await fetchUpstream(`${path}${query}`, url, {
      timeoutMs: QUERY_TIMEOUT_MS,
    });
    if (result.parseError) {
      return res.status(result.status || 502).json({
        error: true,
        message: result.parseError,
      });
    }
    return res.status(result.status || 502).json(redact(result.body));
  } catch (err) {
    return res.status(502).json({
      error: true,
      message: safeMessage(err),
    });
  }
});

router.get("/ui", (_req, res) => {
  if (rejectUi(res)) {
    return;
  }
  res.setHeader("Cache-Control", "no-store");
  res.type("html").send(uiPage());
});

router.get("/ui/status", (_req, res) => {
  if (rejectUi(res)) {
    return;
  }
  res.setHeader("Cache-Control", "no-store");
  return res.json({
    ...snapshot(),
    ui: true,
    homeAssistantBudgetMs: HA_RESPONSE_BUDGET_MS,
    homeAssistantClientTimeoutMs: HA_CLIENT_TIMEOUT_MS,
    queryTimeoutMs: QUERY_TIMEOUT_MS,
    liveVoltage: "experimental",
  });
});

router.post("/ui/query", async (_req, res) => {
  if (rejectUi(res)) {
    return;
  }
  res.setHeader("Cache-Control", "no-store");
  const started = Date.now();
  const url = userUrl();
  const report: Record<string, unknown> = {
    startedAt: new Date(started).toISOString(),
    homeAssistantClientTimeoutMs: HA_CLIENT_TIMEOUT_MS,
  };
  try {
    let user: UpstreamResult;
    try {
      user = await fetchUpstream("query-user", url, { timeoutMs: QUERY_TIMEOUT_MS });
    } catch (err) {
      const message = safeMessage(err);
      recordError("query", message);
      report.durationMs = Date.now() - started;
      report.exceedsHomeAssistantTimeout = Date.now() - started > HA_CLIENT_TIMEOUT_MS;
      report.user = {
        url: redactString(url, configuredSecrets()),
        status: 0,
        durationMs: Date.now() - started,
        error: message,
        body: null,
      };
      report.voltage = null;
      report.payload = null;
      report.payloadError = message;
      return res.json(report);
    }

    report.user = {
      url: redactString(url, configuredSecrets()),
      status: user.status,
      durationMs: user.durationMs,
      ...(user.parseError || user.status < 200 || user.status >= 300
        ? { error: user.parseError ?? `HTTP ${user.status}` }
        : {}),
      body: user.parseError ? null : redact(user.body),
    };

    if (user.parseError || user.status < 200 || user.status >= 300) {
      const message = user.parseError ?? `Whisker user request returned HTTP ${user.status}`;
      recordError("query", message);
      report.durationMs = Date.now() - started;
      report.exceedsHomeAssistantTimeout = Date.now() - started > HA_CLIENT_TIMEOUT_MS;
      report.voltage = null;
      report.payload = null;
      report.payloadError = message;
      return res.json(report);
    }

    const attempts: VoltageAttemptView[] = [];
    try {
      report.payload = await buildHomePayload(
        user.body,
        QUERY_TIMEOUT_MS,
        "query-voltage",
        attempts
      );
      report.payloadError = null;
    } catch (err) {
      const message = safeMessage(err);
      recordError("query", message);
      report.payload = null;
      report.payloadError = message;
    }
    report.voltage = { attempts };
  } catch (err) {
    const message = safeMessage(err);
    recordError("query", message);
    report.payload = null;
    report.payloadError = message;
  }
  report.durationMs = Date.now() - started;
  report.exceedsHomeAssistantTimeout =
    Number(report.durationMs) > HA_CLIENT_TIMEOUT_MS;
  return res.json(report);
});

router.get("/ui/live/voltage", (req: Request, res: Response) => {
  if (rejectUi(res)) {
    return;
  }
  res.status(200);
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();
  let ended = false;
  const send = (event: LiveEvent) => {
    if (ended || res.writableEnded) {
      return;
    }
    res.write(`data: ${JSON.stringify(event)}\n\n`);
  };
  send({
    type: "status",
    state: "open",
    message:
      "Experimental live voltage. Samples stay on this page and are not added to GET /. The hub protocol matches the public Ting clients and was not verified with a live Whisker account in this build.",
  });
  const unsubscribe = liveVoltage.subscribe(send);
  const heartbeat = setInterval(() => {
    if (!ended && !res.writableEnded) {
      res.write(`: keepalive\n\n`);
    }
  }, 15000);
  const finish = () => {
    if (ended) {
      return;
    }
    ended = true;
    clearInterval(heartbeat);
    unsubscribe();
    if (!res.writableEnded) {
      res.end();
    }
  };
  req.on("close", finish);
  res.on("error", finish);
});

/** Repeated identical failure lines are skipped so a 60s scan does not fill the log. */
let lastVoltageWarn = "";

/**
 * History route first. A 400 usually means `localDate` was rejected, so retry
 * once without it. Transport errors, timeouts, and other HTTP errors leave the
 * voltage fields to qualityMetric, or null, and still return the rest of GET /.
 * `timeoutMs` bounds this whole phase so a hung history call cannot eat the
 * Home Assistant budget.
 */
async function loadVoltage(
  device: unknown,
  timeZone: unknown,
  timeoutMs: number,
  name = "voltage",
  attempts?: VoltageAttemptView[]
): Promise<VoltageFields> {
  const serial = deviceSerial(device);
  const userId = process.env.USER_ID ?? "";
  if (!serial || !userId) {
    return { fields: voltageFieldsFrom(device, null), problem: null };
  }

  const left = deadline - Date.now();
  if (left < 500) {
    const problem =
      "history request skipped so GET / can return within the Home Assistant time budget";
    warnOnce(`[voltage] ${problem}`);
    return { fields: voltageFieldsFrom(device, null), problem };
  }

  const started = Date.now();
  const left = () => Math.max(1, timeoutMs - (Date.now() - started));
  const dated = voltageHistoryUrl(
    GlobalVars.api,
    serial,
    userId,
    localMidnight(timeZone)
  );
  let currentUrl = dated;
  try {
    let result = await fetchUpstream(name, dated, { timeoutMs: left() });
    attempts?.push(attemptView(dated, result));
    if (result.status === 400 && left() > 50) {
      currentUrl = voltageHistoryUrl(GlobalVars.api, serial, userId);
      result = await fetchUpstream(name, currentUrl, { timeoutMs: left() });
      attempts?.push(attemptView(currentUrl, result));
    }
    if (!readableSeries(result)) {
      const problem = voltageProblem(result);
      warnOnce(`[voltage] ${problem}`);
      return { fields: voltageFieldsFrom(device, null), problem };
    }
    lastVoltageWarn = "";
    return { fields: voltageFieldsFrom(device, result.body), problem: null };
  } catch (err) {
    const message = safeMessage(err);
    attempts?.push({
      url: redactString(currentUrl, configuredSecrets()),
      status: 0,
      durationMs: Date.now() - started,
      error: message,
      body: null,
    });
    warnOnce(`[voltage] history request failed: ${message}`);
    return voltageFieldsFrom(device, null);
  }
}

function attemptView(url: string, result: UpstreamResult): VoltageAttemptView {
  const failed = Boolean(result.parseError) || result.status < 200 || result.status >= 300;
  return {
    url: redactString(url, configuredSecrets()),
    status: result.status,
    durationMs: result.durationMs,
    ...(failed ? { error: result.parseError ?? `HTTP ${result.status}` } : {}),
    body: result.parseError ? null : redact(result.body),
  };
}

function readableSeries(result: UpstreamResult): boolean {
  return !result.parseError && result.status >= 200 && result.status < 300;
}

function voltageProblem(result: UpstreamResult): string {
  const detail = result.parseError
    ? `HTTP ${result.status} with an unreadable body`
    : `HTTP ${result.status}`;
  return `history request returned ${detail}`;
}

function warnOnce(line: string): void {
  recordError("voltage", line);
  if (line === lastVoltageWarn) {
    return;
  }
  lastVoltageWarn = line;
  console.warn(line);
}

export default router;
