/** Single self-contained troubleshooting page. No external assets. */
export function uiPage(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>Whisker Private API — troubleshooting</title>
<style>
  :root { color-scheme: light; --bg: #f4f1ea; --card: #fffdf8; --ink: #1c1915; --muted: #5c564c; --line: #e4dccf; --ok: #0f7a45; --warn: #8a5a00; --bad: #a32020; --accent: #1f4d3a; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 15px/1.45 ui-sans-serif, system-ui, sans-serif; background: var(--bg); color: var(--ink); }
  header, main { width: min(1100px, calc(100% - 32px)); margin: 0 auto; }
  header { padding: 28px 0 8px; }
  h1 { font-size: 1.55rem; margin: 0 0 6px; }
  h2 { font-size: 1.05rem; margin: 0 0 10px; }
  p { margin: 0 0 10px; }
  .muted { color: var(--muted); }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; }
  section { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 16px; margin: 14px 0; }
  .stat b { display: block; font-size: 1.05rem; margin-top: 2px; word-break: break-word; }
  .ok { color: var(--ok); } .warn { color: var(--warn); } .bad { color: var(--bad); }
  button, label.switch { font: inherit; }
  button { background: var(--accent); color: white; border: 0; border-radius: 8px; padding: 8px 12px; cursor: pointer; }
  button.secondary { background: transparent; color: var(--accent); border: 1px solid var(--accent); }
  button:disabled { opacity: 0.6; cursor: wait; }
  .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { text-align: left; vertical-align: top; padding: 6px 8px; border-bottom: 1px solid var(--line); }
  th { color: var(--muted); font-weight: 600; }
  pre { margin: 0; white-space: pre-wrap; word-break: break-word; font: 12px/1.4 ui-monospace, monospace; background: #f7f4ee; padding: 10px; border-radius: 8px; }
  details { margin-top: 6px; }
  .banner { border-radius: 8px; padding: 10px 12px; background: #fff4f2; border: 1px solid #f0c9c4; }
  .banner.quiet { background: #f3f7f4; border-color: #cfe0d6; }
  .live-readout { font-size: 2.4rem; font-variant-numeric: tabular-nums; margin: 8px 0; }
  .experimental { border-color: #e2c98a; }
  code { font: 12px ui-monospace, monospace; }
</style>
</head>
<body>
<header>
  <h1>Whisker Private API</h1>
  <p class="muted">Troubleshooting view for the service Home Assistant polls. Nothing on this page changes the <code>GET /</code> response shape. Keys are masked before they are shown.</p>
</header>
<main>
  <section>
    <h2>Service health</h2>
    <div id="health" class="grid"></div>
  </section>
  <section>
    <h2>Last error</h2>
    <div id="error" class="banner quiet">Loading…</div>
  </section>
  <section>
    <h2>Current GET / payload</h2>
    <p class="muted">The last successful body this process returned to Home Assistant. It updates when Home Assistant polls, or when you load <code>GET /</code> yourself.</p>
    <div id="payload-meta" class="muted"></div>
    <pre id="payload">No successful GET / yet.</pre>
  </section>
  <section>
    <div class="row">
      <button id="query" type="button">Query Whisker now</button>
      <button id="refresh" class="secondary" type="button">Refresh</button>
      <label><input id="auto" type="checkbox" checked> Auto-refresh</label>
      <span id="query-state" class="muted"></span>
    </div>
    <p class="muted">Query calls Whisker immediately (no cache) and builds the same Home Assistant payload. It waits up to the query timeout so you can see the real upstream time. Home Assistant gives up at 10 seconds; <code>GET /</code> itself still answers inside its own budget and does not wait on this button.</p>
    <div id="query-result"></div>
  </section>
  <section>
    <h2>Recent incoming requests</h2>
    <p class="muted">Home Assistant's poll is <code>GET /</code>. Status polls of this page are not listed.</p>
    <div id="incoming"></div>
  </section>
  <section>
    <h2>Upstream calls to Whisker</h2>
    <p class="muted">The user document and the voltage history call that feed <code>GET /</code> stay pinned here. The table is the latest calls, including debug reads when <code>DEBUG</code> is on. Response bodies are redacted.</p>
    <div id="pinned"></div>
    <div id="upstream"></div>
  </section>
  <section class="experimental">
    <h2>Live voltage <span class="warn">(experimental)</span></h2>
    <p>The in-app gauge uses the SignalR hub <code>wss://signalr.api.wskr.io/dataHub</code> (about four samples a second). This page can open that hub only while the toggle is on, then relay samples over server-sent events. <code>GET /</code> does not open the hub and does not include these samples.</p>
    <p>The handshake and method names follow the public Ting clients: MessagePack handshake, <code>UnInitializeStreaming</code>, then <code>InitializeStreaming</code> for <code>ComboBinaryData</code>, with the device serial as <code>StationId</code>. This build was checked against a local stand-in of that protocol, not against a live Whisker account. Hub errors show below.</p>
    <p class="warn">The hub keeps one subscription per station. This client sends <code>UnInitializeStreaming</code> before subscribe and again when you turn the stream off. If the Ting app's live gauge goes blank after a dropped connection, turn this stream on and off once so the release is sent, or reopen the Ting app.</p>
    <label class="row"><input id="live-toggle" type="checkbox"> Show experimental live voltage</label>
    <div id="live-readout" class="live-readout">—</div>
    <div id="live-meta" class="muted"></div>
    <pre id="live-log"></pre>
  </section>
</main>
<script>
const $ = (id) => document.getElementById(id);
const HA_LIMIT = 10000;
let liveSource = null;
let liveWanted = false;
const liveLog = [];

function text(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  return JSON.stringify(value, null, 2);
}

function clsForStatus(status) {
  if (status >= 500 || status === 0) return "bad";
  if (status >= 400) return "warn";
  return "ok";
}

function clsForMs(ms, budget) {
  if (typeof ms !== "number") return "";
  if (ms >= HA_LIMIT) return "bad";
  if (typeof budget === "number" && ms >= budget) return "warn";
  return "ok";
}

function card(label, value, cls) {
  const wrap = document.createElement("div");
  wrap.className = "stat";
  const name = document.createElement("div");
  name.className = "muted";
  name.textContent = label;
  const strong = document.createElement("b");
  if (cls) strong.className = cls;
  strong.textContent = value;
  wrap.append(name, strong);
  return wrap;
}

function renderHealth(data) {
  const cfg = data.config || {};
  const root = $("health");
  root.replaceChildren(
    card("Uptime", data.uptimeSeconds + "s"),
    card("Version", data.version || "unknown"),
    card("Commit", data.commit || "unavailable"),
    card("USER_ID", cfg.userIdSet ? String(cfg.userId) : "not set", cfg.userIdSet ? "ok" : "bad"),
    card("API_KEY", cfg.apiKeySet ? cfg.apiKeyMasked + " (" + cfg.apiKeyLength + " chars)" : "not set", cfg.apiKeySet ? "ok" : "bad"),
    card("DEBUG", data.debug ? "on" : "off"),
    card("GET / budget", (data.homeAssistantBudgetMs || "?") + " ms"),
    card("Started", data.startedAt || "")
  );
}

function renderError(data) {
  const box = $("error");
  const err = data.lastError;
  if (!err) {
    box.className = "banner quiet";
    box.textContent = "None recorded since this process started.";
    return;
  }
  box.className = "banner";
  box.textContent = err.at + "  [" + err.source + "]  " + err.message;
}

function renderPayload(data) {
  $("payload-meta").textContent = data.lastHomePayloadAt
    ? "Returned at " + data.lastHomePayloadAt
    : "Waiting for the next successful GET /.";
  $("payload").textContent = data.lastHomePayload
    ? text(data.lastHomePayload)
    : "No successful GET / yet.";
}

function bodyDetails(body) {
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = "body";
  const pre = document.createElement("pre");
  pre.textContent = text(body);
  details.append(summary, pre);
  return details;
}

function renderTable(rows, columns) {
  const table = document.createElement("table");
  const head = document.createElement("tr");
  for (const col of columns) {
    const th = document.createElement("th");
    th.textContent = col.label;
    head.append(th);
  }
  const thead = document.createElement("thead");
  thead.append(head);
  const tbody = document.createElement("tbody");
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = columns.length;
    td.textContent = "None yet.";
    tr.append(td);
    tbody.append(tr);
  }
  for (const row of rows) {
    const tr = document.createElement("tr");
    for (const col of columns) {
      const td = document.createElement("td");
      const value = col.value(row);
      if (col.details) {
        td.append(bodyDetails(value));
      } else {
        td.textContent = value === undefined || value === null ? "" : String(value);
        if (col.className) td.className = col.className(row);
      }
      tr.append(td);
    }
    tbody.append(tr);
  }
  table.append(thead, tbody);
  return table;
}

function renderIncoming(data) {
  $("incoming").replaceChildren(renderTable(data.incoming || [], [
    { label: "Time", value: (r) => r.at },
    { label: "Client", value: (r) => r.ip },
    { label: "Request", value: (r) => r.method + " " + r.path },
    { label: "Status", value: (r) => r.status, className: (r) => clsForStatus(r.status) },
    { label: "ms", value: (r) => r.durationMs, className: (r) => clsForMs(r.durationMs, data.homeAssistantBudgetMs) },
    { label: "Body", value: (r) => r.body, details: true }
  ]));
}

function upstreamColumns() {
  return [
    { label: "Time", value: (r) => r.at },
    { label: "Name", value: (r) => r.name },
    { label: "Request", value: (r) => r.method + " " + r.url },
    { label: "Status", value: (r) => r.status, className: (r) => clsForStatus(r.status) },
    { label: "ms", value: (r) => r.durationMs, className: (r) => clsForMs(r.durationMs, HA_LIMIT) },
    { label: "Error", value: (r) => r.error || "", className: (r) => r.error ? "bad" : "" },
    { label: "Body", value: (r) => r.body, details: true }
  ];
}

function renderUpstream(data) {
  const pinned = data.pinnedUpstream || {};
  const rows = [pinned.user, pinned.voltage].filter(Boolean);
  const wrap = document.createElement("div");
  const title = document.createElement("p");
  title.className = "muted";
  title.textContent = "Latest user and voltage calls from GET /";
  wrap.append(title, renderTable(rows, upstreamColumns()));
  $("pinned").replaceChildren(wrap);
  $("upstream").replaceChildren(renderTable(data.upstream || [], upstreamColumns()));
}

async function refresh() {
  if (document.querySelector("details[open]")) return;
  const res = await fetch("/ui/status", { cache: "no-store" });
  if (!res.ok) throw new Error("status HTTP " + res.status);
  const data = await res.json();
  renderHealth(data);
  renderError(data);
  renderPayload(data);
  renderIncoming(data);
  renderUpstream(data);
}

function attemptBlock(attempt) {
  const wrap = document.createElement("div");
  const line = document.createElement("p");
  const slow = attempt.durationMs >= HA_LIMIT;
  line.textContent = (attempt.error ? "Error " : "OK ") + attempt.status + " in " + attempt.durationMs + " ms";
  line.className = attempt.error || slow ? "bad" : "ok";
  const url = document.createElement("p");
  url.className = "muted";
  url.textContent = attempt.url || "";
  wrap.append(line, url);
  if (attempt.error) {
    const err = document.createElement("p");
    err.className = "bad";
    err.textContent = attempt.error;
    wrap.append(err);
  }
  if (slow) {
    const note = document.createElement("p");
    note.className = "bad";
    note.textContent = "This attempt alone exceeds Home Assistant's 10 second timeout.";
    wrap.append(note);
  }
  wrap.append(bodyDetails(attempt.body));
  return wrap;
}

function renderQuery(data) {
  const root = $("query-result");
  root.replaceChildren();
  const head = document.createElement("p");
  const total = data.durationMs;
  head.textContent = "Total " + total + " ms";
  head.className = data.exceedsHomeAssistantTimeout ? "bad" : "ok";
  root.append(head);
  if (data.exceedsHomeAssistantTimeout) {
    const note = document.createElement("p");
    note.className = "bad";
    note.textContent = "Whisker took longer than Home Assistant's 10 second REST timeout. A poll of GET / would be reported as unable to gather data even if this service eventually answered. GET / now stops at its own budget and still returns the site fields when only voltage is slow.";
    root.append(note);
  }
  const userTitle = document.createElement("h2");
  userTitle.textContent = "Raw user document";
  root.append(userTitle);
  if (data.user) root.append(attemptBlock(data.user));
  const voltTitle = document.createElement("h2");
  voltTitle.textContent = "Raw voltage history";
  root.append(voltTitle);
  const attempts = data.voltage && data.voltage.attempts ? data.voltage.attempts : [];
  if (!attempts.length) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No voltage call was made.";
    root.append(empty);
  }
  for (const attempt of attempts) root.append(attemptBlock(attempt));
  const payTitle = document.createElement("h2");
  payTitle.textContent = "Home Assistant payload";
  root.append(payTitle);
  if (data.payloadError) {
    const err = document.createElement("p");
    err.className = "bad";
    err.textContent = data.payloadError;
    root.append(err);
  }
  const pre = document.createElement("pre");
  pre.textContent = data.payload ? text(data.payload) : "No payload.";
  root.append(pre);
}

async function queryNow() {
  const button = $("query");
  button.disabled = true;
  $("query-state").textContent = "Calling Whisker…";
  try {
    const res = await fetch("/ui/query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    });
    const data = await res.json();
    renderQuery(data);
    $("query-state").textContent = "Finished in " + data.durationMs + " ms";
    await refresh();
  } catch (err) {
    $("query-state").textContent = err && err.message ? err.message : String(err);
  } finally {
    button.disabled = false;
  }
}

function pushLive(line) {
  liveLog.push(line);
  if (liveLog.length > 30) liveLog.shift();
  $("live-log").textContent = liveLog.join("\\n");
}

function stopLive() {
  liveWanted = false;
  if (liveSource) {
    liveSource.close();
    liveSource = null;
  }
}

function startLive() {
  stopLive();
  liveWanted = true;
  liveLog.length = 0;
  pushLive("Connecting…");
  liveSource = new EventSource("/ui/live/voltage");
  liveSource.onmessage = (ev) => {
    let data;
    try { data = JSON.parse(ev.data); } catch (err) {
      pushLive("Bad event: " + err.message);
      return;
    }
    if (data.type === "sample") {
      const hi = data.voltageHi === null || data.voltageHi === undefined ? "—" : data.voltageHi;
      const lo = data.voltageLo === null || data.voltageLo === undefined ? "—" : data.voltageLo;
      $("live-readout").textContent = data.voltage + " V";
      $("live-meta").textContent = "station " + data.stationId + "  hi " + hi + "  lo " + lo + "  at " + (data.dataTimeUtc || data.at);
      return;
    }
    if (data.type === "closed") {
      pushLive(data.message || "closed");
      $("live-toggle").checked = false;
      $("live-readout").textContent = "—";
      liveWanted = false;
      if (liveSource) {
        liveSource.close();
        liveSource = null;
      }
      return;
    }
    const prefix = data.type === "error" ? "ERROR " : "";
    pushLive(prefix + (data.state ? data.state + ": " : "") + (data.message || data.type));
    if (data.type === "error") $("live-meta").textContent = data.message;
  };
  liveSource.onerror = () => {
    if (liveWanted) pushLive("ERROR event stream interrupted");
  };
}

$("query").addEventListener("click", queryNow);
$("refresh").addEventListener("click", () => refresh().catch((err) => { $("error").textContent = err.message; }));
$("live-toggle").addEventListener("change", () => {
  if ($("live-toggle").checked) startLive();
  else {
    stopLive();
    pushLive("Stopped. The server releases the hub subscription when this is the last viewer.");
    $("live-readout").textContent = "—";
  }
});
refresh().catch((err) => { $("error").textContent = err.message; });
setInterval(() => {
  if ($("auto").checked) refresh().catch(() => undefined);
}, 2000);
</script>
</body>
</html>`;
}
