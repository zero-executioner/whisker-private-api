import express from "express";
import { clearError, HOME_ASSISTANT_BUDGET_MS, noteError } from "../utils/activity";
import {
  fetchAccountReads,
  scheduleAccountReads,
} from "../utils/accountReads";
import {
  configuredSecrets,
  isDebugEnabled,
  redact,
  redactString,
} from "../utils/debug";
import { listSwaggerGets, matchSwaggerGet } from "../utils/swagger";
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

function homeAssistantPayload(fetchAPI: any, voltage: VoltageFields) {
  const site = fetchAPI.sites[0];
  const device = fetchAPI.devices[0];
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

function userUrl(): string {
  return `${GlobalVars.api}/Users/${process.env.USER_ID}`;
}

router.get("/", async (_req, res) => {
  const deadline = Date.now() + HOME_ASSISTANT_BUDGET_MS;
  try {
    const outcome = await withDebugPoll(async () => {
      if (isDebugEnabled()) {
        clearDebugCaptures();
      }
      const fetchAPI: any = await fetchUpstreamJson("user", userUrl(), {
        timeoutMs: Math.max(1, deadline - Date.now()),
      });
      const site = fetchAPI?.sites?.[0];
      const device = fetchAPI?.devices?.[0];
      const loaded = await loadVoltage(device, site?.timeZone, deadline);
      return {
        fetchAPI,
        payload: homeAssistantPayload(fetchAPI, loaded.fields),
        voltageProblem: loaded.problem,
      };
    });
    if (outcome.voltageProblem) {
      noteError("voltage", outcome.voltageProblem);
    } else {
      clearError();
    }
    if (isDebugEnabled()) {
      scheduleAccountReads(outcome.fetchAPI);
    }
    return res.json(outcome.payload);
  } catch (e: any) {
    const message = redactString(String(e?.message ?? e), configuredSecrets());
    noteError("GET /", message);
    return res.status(500).json({
      error: true,
      message,
    });
  }
});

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
  } catch (e: any) {
    refreshError = redactString(String(e.message ?? e), configuredSecrets());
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
    const result = await fetchUpstream(`${path}${query}`, url);
    if (result.parseError) {
      return res.status(result.status || 502).json({
        error: true,
        message: result.parseError,
      });
    }
    return res.status(result.status || 502).json(redact(result.body));
  } catch (e: any) {
    return res.status(502).json({
      error: true,
      message: redactString(String(e.message ?? e), configuredSecrets()),
    });
  }
});

/** Repeated identical failure lines are skipped so a 60s scan does not fill the log. */
let lastVoltageWarn = "";

/**
 * History route first. A 400 usually means `localDate` was rejected, so retry
 * once without it. Transport errors and other HTTP errors leave the voltage
 * fields to qualityMetric, or null, and still return the rest of GET /.
 * The call gives up when the Home Assistant time budget is gone, for the
 * same reason: a hung history request must not hold the REST sensor.
 */
async function loadVoltage(
  device: unknown,
  timeZone: unknown,
  deadline: number
): Promise<{ fields: VoltageFields; problem: string | null }> {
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

  const dated = voltageHistoryUrl(
    GlobalVars.api,
    serial,
    userId,
    localMidnight(timeZone)
  );
  try {
    let result = await fetchUpstream("voltage", dated, { timeoutMs: left });
    const afterDated = deadline - Date.now();
    if (result.status === 400 && afterDated >= 500) {
      result = await fetchUpstream(
        "voltage",
        voltageHistoryUrl(GlobalVars.api, serial, userId),
        { timeoutMs: afterDated }
      );
    }
    if (!readableSeries(result)) {
      const problem = voltageProblem(result);
      warnOnce(`[voltage] ${problem}`);
      return { fields: voltageFieldsFrom(device, null), problem };
    }
    lastVoltageWarn = "";
    return { fields: voltageFieldsFrom(device, result.body), problem: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const problem = `history request failed: ${redactString(message, configuredSecrets())}`;
    warnOnce(`[voltage] ${problem}`);
    return { fields: voltageFieldsFrom(device, null), problem };
  }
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
  if (line === lastVoltageWarn) {
    return;
  }
  lastVoltageWarn = line;
  console.warn(line);
}

export default router;
