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

export default router;
