import express from "express";
import { apiOrigin, GlobalVars } from "../utils/utils";
import {
  configuredSecrets,
  isDebugEnabled,
  redact,
  redactString,
} from "../utils/debug";
import { fetchAccountReads } from "../utils/accountReads";
import { listSwaggerGets, matchSwaggerGet } from "../utils/swagger";
import {
  clearDebugCaptures,
  fetchUpstream,
  fetchUpstreamJson,
  getDebugPayloads,
  withDebugPoll,
} from "../utils/upstream";
import { configuredSecrets, redactString } from "../utils/debug";
import { GlobalVars } from "../utils/utils";
import {
  fetchUpstream,
  fetchUpstreamJson,
  getDebugPayloads,
  UpstreamResult,
} from "../utils/upstream";
import {
  deviceSerial,
  localMidnight,
  voltageFieldsFrom,
  voltageHistoryUrl,
  VoltageFields,
} from "../utils/voltage";
const router = express.Router();

function homeAssistantPayload(fetchAPI: any) {
  return {
    user_id: fetchAPI.user_id,
    site_id: fetchAPI.sites[0].id,
    site_name: fetchAPI.sites[0].displayName,
    site_address:
      fetchAPI.sites[0].addressLine1 +
      " " +
      (fetchAPI.sites[0].addressLine2
        ? fetchAPI.sites[0].addressLine2 + " "
        : "") +
      fetchAPI.sites[0].city +
      " " +
      fetchAPI.sites[0].stateProvince +
      " " +
      fetchAPI.sites[0].postalCode,
    site_timezone: fetchAPI.sites[0].timeZone,
    device_serial: fetchAPI.devices[0].serialNumber,
    device_type: fetchAPI.devices[0].type,
    device_learningMode: fetchAPI.devices[0].learningMode,
    device_hvacVerified: fetchAPI.devices[0].isHvacVerified ? "Yes" : "No",
    group_id: fetchAPI.devices[0].group.id,
    group_name: fetchAPI.devices[0].group.name,
    group_logo: fetchAPI.devices[0].group.logoUrl,
    hazard_powerQualityHazard: fetchAPI.sites[0].isPowerQualityHazard ? "Yes" : "No",
    hazard_isFire: fetchAPI.devices[0].isFire ? "Yes" : "No",
    hazard_efhStatus: fetchAPI.devices[0].fireHazardStatus.efhStatus.status,
    hazard_ufhStatus: fetchAPI.devices[0].fireHazardStatus.ufhStatus.status,
  };
}

function userUrl(): string {
  return `${GlobalVars.api}/Users/${process.env.USER_ID}`;
}
    const site = fetchAPI.sites[0];
    const device = fetchAPI.devices[0];
    const voltage = await loadVoltage(device, site.timeZone);

    const json = {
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

router.get("/", async (_req, res) => {
  try {
    const json = await withDebugPoll(async () => {
      if (isDebugEnabled()) {
        clearDebugCaptures();
      }
      const fetchAPI: any = await fetchUpstreamJson("user", userUrl());
      const payload = homeAssistantPayload(fetchAPI);
      if (isDebugEnabled()) {
        await fetchAccountReads(fetchAPI);
      }
      return payload;
    });
    return res.json(json);
  } catch (e: any) {
    return res.status(500).json({
      error: true,
      message: e.message,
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
 */
async function loadVoltage(
  device: unknown,
  timeZone: unknown
): Promise<VoltageFields> {
  const serial = deviceSerial(device);
  const userId = process.env.USER_ID ?? "";
  if (!serial || !userId) {
    return voltageFieldsFrom(device, null);
  }

  const dated = voltageHistoryUrl(
    GlobalVars.api,
    serial,
    userId,
    localMidnight(timeZone)
  );
  try {
    let result = await fetchUpstream("voltage", dated);
    if (result.status === 400) {
      result = await fetchUpstream(
        "voltage",
        voltageHistoryUrl(GlobalVars.api, serial, userId)
      );
    }
    if (!readableSeries(result)) {
      warnVoltage(result);
      return voltageFieldsFrom(device, null);
    }
    lastVoltageWarn = "";
    return voltageFieldsFrom(device, result.body);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    warnOnce(
      `[voltage] history request failed: ${redactString(message, configuredSecrets())}`
    );
    return voltageFieldsFrom(device, null);
  }
}

function readableSeries(result: UpstreamResult): boolean {
  return !result.parseError && result.status >= 200 && result.status < 300;
}

function warnVoltage(result: UpstreamResult): void {
  const detail = result.parseError
    ? `HTTP ${result.status} with an unreadable body`
    : `HTTP ${result.status}`;
  warnOnce(`[voltage] history request returned ${detail}`);
}

function warnOnce(line: string): void {
  if (line === lastVoltageWarn) {
    return;
  }
  lastVoltageWarn = line;
  console.warn(line);
}

export default router;
