/**
 * One HTML page for LAN troubleshooting. No extra npm dependency.
 * The page polls GET /ui/data. Both routes are 404 when UI_ENABLED is
 * false, 0, no, or off. Unset means the page is on.
 */

import express from "express";
import { activitySnapshot, isUiEnabled } from "./activity";

const router = express.Router();

router.get("/favicon.ico", (_req, res) => {
  res.status(204).end();
});

router.get("/ui", (_req, res) => {
  if (!isUiEnabled()) {
    return res.status(404).json({ error: true, message: "Not found" });
  }
  res.set("Cache-Control", "no-store");
  return res.type("html").send(page());
});

router.get("/ui/data", (_req, res) => {
  if (!isUiEnabled()) {
    return res.status(404).json({ error: true, message: "Not found" });
  }
  res.set("Cache-Control", "no-store");
  return res.json(activitySnapshot());
});

export default router;

function page(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Whisker Private API — troubleshooting</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #f3f4f6;
      --card: #fff;
      --ink: #1c1917;
      --muted: #57534e;
      --line: #e7e5e4;
      --ok: #166534;
      --ok-bg: #ecfdf3;
      --bad: #991b1b;
      --bad-bg: #fef2f2;
      --warn: #92400e;
      --warn-bg: #fffbeb;
      --accent: #1e3a8a;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font: 15px/1.45 system-ui, -apple-system, Segoe UI, sans-serif;
      background: var(--bg);
      color: var(--ink);
    }
    main { max-width: 1100px; margin: 0 auto; padding: 24px 16px 48px; }
    h1 { font-size: 1.45rem; margin: 0 0 8px; }
    h2 { font-size: 1.05rem; margin: 0 0 12px; }
    p { margin: 0 0 12px; }
    .lede { color: var(--muted); max-width: 70ch; }
    section {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 16px;
      margin: 16px 0;
    }
    .banner {
      border-radius: 10px;
      padding: 12px 14px;
      margin: 16px 0;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .banner.bad { background: var(--bad-bg); color: var(--bad); border: 1px solid #fecaca; }
    .banner.ok { background: var(--ok-bg); color: var(--ok); border: 1px solid #bbf7d0; }
    .banner.warn { background: var(--warn-bg); color: var(--warn); border: 1px solid #fde68a; }
    .grid { display: grid; grid-template-columns: 180px 1fr; gap: 6px 12px; margin: 0; }
    .grid dt { color: var(--muted); }
    .grid dd { margin: 0; }
    .row { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    button {
      background: var(--accent);
      color: #fff;
      border: 0;
      border-radius: 8px;
      padding: 8px 14px;
      font: inherit;
      cursor: pointer;
    }
    button:disabled { opacity: 0.6; cursor: wait; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid var(--line); vertical-align: top; }
    th { color: var(--muted); font-weight: 600; }
    .mono, pre { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; }
    pre {
      margin: 8px 0 0;
      padding: 10px;
      background: #fafaf9;
      border: 1px solid var(--line);
      border-radius: 8px;
      max-height: 320px;
      overflow: auto;
      white-space: pre-wrap;
      word-break: break-word;
      font-size: 12px;
    }
    #ha-body { max-height: 480px; }
    td.url { overflow-wrap: anywhere; max-width: 28rem; }
    th, td.num { white-space: nowrap; }
    .ok { color: var(--ok); }
    .bad { color: var(--bad); font-weight: 600; }
    .warn { color: var(--warn); }
    .scroll { overflow-x: auto; }
    .meta { color: var(--muted); font-size: 13px; }
    a { color: var(--accent); }
  </style>
</head>
<body>
<main>
  <h1>Whisker Private API</h1>
  <p class="lede">This page shows what the service is actually returning. Home Assistant polls <span class="mono">GET /</span> about every 60 seconds. If the payload below is the JSON you expect and the status is 200, look next at the REST sensor URL, port, timeout, or template. If the status is an error, or the upstream calls are failing, the problem is this service or api.wskr.io.</p>
  <div id="error"></div>
  <section>
    <h2>Service</h2>
    <dl class="grid" id="health"></dl>
  </section>
  <section>
    <div class="row">
      <h2 style="margin:0">GET / as Home Assistant receives it</h2>
      <button id="fetch-now" type="button">Fetch GET / now</button>
    </div>
    <p class="meta" id="ha-meta"></p>
    <div id="ha-warn"></div>
    <pre id="ha-body">No request yet.</pre>
  </section>
  <section>
    <h2>Recent requests to this service</h2>
    <p class="meta">Time, client IP, path, status, and the body that was returned. The page's own polls are not listed. Client IP is the TCP peer; in Docker that is often the bridge or the host.</p>
    <div class="scroll"><table><thead><tr>
      <th>Time</th><th>Client</th><th>Request</th><th>Status</th><th>Time taken</th><th></th>
    </tr></thead><tbody id="incoming"></tbody></table></div>
  </section>
  <section>
    <h2>Recent calls to api.wskr.io</h2>
    <p class="meta">Method, URL, status, timing, and the raw response with secrets removed. A voltage history failure still lets GET / return; it shows up here and in the error banner.</p>
    <div class="scroll"><table><thead><tr>
      <th>Time</th><th>Name</th><th>Call</th><th>Status</th><th>Time taken</th><th>Error</th><th></th>
    </tr></thead><tbody id="upstream"></tbody></table></div>
  </section>
</main>
<script>
(function () {
  var dataUrl = "/ui/data";

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtTime(iso) {
    if (!iso) return "";
    var d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString();
  }

  function fmtUptime(seconds) {
    var s = Math.max(0, Math.floor(seconds || 0));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var r = s % 60;
    if (h > 0) return h + "h " + m + "m " + r + "s";
    if (m > 0) return m + "m " + r + "s";
    return r + "s";
  }

  function fmtMs(ms) {
    if (ms == null) return "";
    if (ms < 1000) return ms + " ms";
    return (ms / 1000).toFixed(1) + " s";
  }

  function statusClass(code) {
    if (code >= 200 && code < 300) return "ok";
    if (!code || code >= 400) return "bad";
    return "warn";
  }

  function statusText(code) {
    if (!code) return "failed";
    return String(code);
  }

  function bodyText(body) {
    if (body == null) return "";
    if (typeof body === "string") return body;
    try { return JSON.stringify(body, null, 2); }
    catch (e) { return String(body); }
  }

  var lastIncoming = "";
  var lastUpstream = "";

  function openKeys(rootId) {
    var keys = [];
    var nodes = document.querySelectorAll("#" + rootId + " details[open]");
    for (var i = 0; i < nodes.length; i++) {
      keys.push(nodes[i].getAttribute("data-key"));
    }
    return keys;
  }

  function restoreKeys(rootId, keys) {
    for (var i = 0; i < keys.length; i++) {
      var el = document.querySelector("#" + rootId + " details[data-key=\\"" + keys[i] + "\\"]");
      if (el) el.open = true;
    }
  }

  function render(snapshot) {
    var health = snapshot.health;
    var errorEl = document.getElementById("error");
    if (snapshot.lastError) {
      errorEl.className = "banner bad";
      errorEl.textContent =
        "Last error (" + snapshot.lastError.source + ") at " +
        fmtTime(snapshot.lastError.at) + "\\n" + snapshot.lastError.message +
        "\\nA later successful GET / clears this banner. Older failures stay in the tables.";
    } else {
      errorEl.className = "banner ok";
      errorEl.textContent = "No error on the latest GET /. Older failures, if any, are still in the tables.";
    }

    var keyLine = health.apiKeySet
      ? "set (" + health.apiKeyMasked + ")"
      : "missing";
    var rows = [
      ["Uptime", fmtUptime(health.uptimeSeconds)],
      ["Started", fmtTime(health.startedAt)],
      ["Version", health.version || "unknown"],
      ["Commit", health.commit || "unavailable"],
      ["USER_ID", health.userIdSet ? "set" : "missing"],
      ["API_KEY", keyLine],
      ["Debug logging", health.debug ? "on" : "off"],
      ["GET / time budget", fmtMs(health.homeAssistantBudgetMs)]
    ];
    document.getElementById("health").innerHTML = rows.map(function (row) {
      var klass = "";
      if (row[0] === "USER_ID" || row[0] === "API_KEY") {
        klass = row[1].indexOf("missing") === 0 ? "bad" : "ok";
      }
      return "<dt>" + esc(row[0]) + "</dt><dd class=\\"" + klass + "\\">" + esc(row[1]) + "</dd>";
    }).join("");

    var ha = snapshot.homeAssistant;
    var meta = document.getElementById("ha-meta");
    var warn = document.getElementById("ha-warn");
    var body = document.getElementById("ha-body");
    if (!ha) {
      meta.textContent = "Nothing has called GET / since this process started. Home Assistant will, or use the button.";
      warn.innerHTML = "";
      body.textContent = "No request yet.";
    } else {
      meta.textContent = fmtTime(ha.at) + " · HTTP " + ha.status + " · " + fmtMs(ha.durationMs);
      if (ha.durationMs >= health.homeAssistantBudgetMs || ha.status >= 400) {
        warn.className = "banner warn";
        warn.textContent = ha.status >= 400
          ? "Home Assistant would not get a normal payload from this response."
          : "This response used the whole time budget. Home Assistant's default REST timeout is 10 seconds.";
      } else {
        warn.className = "";
        warn.textContent = "";
      }
      body.textContent = bodyText(ha.body);
    }

    var incomingJson = JSON.stringify(snapshot.incoming || []);
    if (incomingJson !== lastIncoming) {
      var openIncoming = openKeys("incoming");
      var incomingRows = snapshot.incoming || [];
      document.getElementById("incoming").innerHTML = incomingRows.length
        ? incomingRows.map(function (row) {
            return "<tr><td class=\\"num\\">" + esc(fmtTime(row.at)) + "</td><td class=\\"mono num\\">" + esc(row.ip) +
              "</td><td class=\\"mono url\\">" + esc(row.method + " " + row.path) +
              "</td><td class=\\"num " + statusClass(row.status) + "\\">" + esc(statusText(row.status)) +
              "</td><td class=\\"num\\">" + esc(fmtMs(row.durationMs)) +
              "</td><td><details data-key=\\"" + row.id + "\\"><summary>Body</summary><pre>" +
              esc(bodyText(row.body)) + "</pre></details></td></tr>";
          }).join("")
        : "<tr><td colspan=\\"6\\">No requests yet. The last " + snapshot.limits.incoming + " are kept.</td></tr>";
      lastIncoming = incomingJson;
      restoreKeys("incoming", openIncoming);
    }

    var upstreamJson = JSON.stringify(snapshot.upstream || []);
    if (upstreamJson !== lastUpstream) {
      var openUpstream = openKeys("upstream");
      var upstreamRows = snapshot.upstream || [];
      document.getElementById("upstream").innerHTML = upstreamRows.length
        ? upstreamRows.map(function (row) {
            var err = row.error ? "<span class=\\"bad\\">" + esc(row.error) + "</span>" : "";
            return "<tr><td class=\\"num\\">" + esc(fmtTime(row.at)) + "</td><td class=\\"mono num\\">" + esc(row.name) +
              "</td><td class=\\"mono url\\">" + esc(row.method + " " + row.url) +
              "</td><td class=\\"num " + statusClass(row.status) + "\\">" + esc(statusText(row.status)) +
              "</td><td class=\\"num\\">" + esc(fmtMs(row.durationMs)) + "</td><td>" + err +
              "</td><td><details data-key=\\"" + row.id + "\\"><summary>Response</summary><pre>" +
              esc(bodyText(row.body)) + "</pre></details></td></tr>";
          }).join("")
        : "<tr><td colspan=\\"7\\">No upstream calls yet. The last " + snapshot.limits.upstream + " are kept.</td></tr>";
      lastUpstream = upstreamJson;
      restoreKeys("upstream", openUpstream);
    }
  }

  function refresh() {
    return fetch(dataUrl, { cache: "no-store" }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(render);
  }

  document.getElementById("fetch-now").addEventListener("click", function () {
    var btn = document.getElementById("fetch-now");
    btn.disabled = true;
    btn.textContent = "Fetching...";
    fetch("/", { cache: "no-store" }).catch(function () {}).then(function () {
      btn.disabled = false;
      btn.textContent = "Fetch GET / now";
      return refresh();
    }).catch(function (err) {
      document.getElementById("error").className = "banner bad";
      document.getElementById("error").textContent = "Could not refresh the page: " + err;
    });
  });

  refresh().catch(function (err) {
    document.getElementById("error").className = "banner bad";
    document.getElementById("error").textContent = "Could not load /ui/data: " + err;
  });
  setInterval(function () {
    refresh().catch(function () {});
  }, 4000);
})();
</script>
</body>
</html>`;
}
