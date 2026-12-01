import express from "express";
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

router.get("/", async (_req, res) => {
  try {
    const fetchAPI: any = await fetchUpstreamJson(
      "user",
      `${GlobalVars.api}/Users/${process.env.USER_ID}`
    );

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

    return res.json(json);
  } catch (e: any) {
    return res.status(500).json({
      error: true,
      message: e.message,
    });
  }
});

router.get("/debug/raw", (_req, res) => {
  const payloads = getDebugPayloads();
  if (!payloads) {
    return res.status(404).json({
      error: true,
      message: "Not found",
    });
  }

  return res.json({
    debug: true,
    payloads,
    ...(payloads.length === 0
      ? {
          message:
            "No upstream response has been captured yet. Request GET / to fetch the user payload (Home Assistant does this on its scan interval), then request /debug/raw again.",
        }
      : {}),
  });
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
