import express from "express";
import { Request, Response } from "express";
import cors from "cors";
import "dotenv/config";
import { isUiEnabled, noteError, traceIncoming } from "./utils/activity";
import { configuredSecrets, isDebugEnabled, redactString } from "./utils/debug";
import { HttpError } from "./utils/utils";
import ui from "./utils/ui";

import controllers from "./controllers";
const app = express();

/* Middlewares */
app.use(express.json());
app.use(cors());
app.use(traceIncoming);
app.use(ui);
app.use(controllers);

app.use((err: any, _req: Request, res: Response, _next: Function) => {
  const raw =
    err instanceof HttpError
      ? err.errMessage
      : err?.message || "5xx server error";
  const message = redactString(String(raw), configuredSecrets());
  noteError("server", message);
  const code = err instanceof HttpError ? err.statusCode : 500;
  res.status(code).json({
    error: true,
    message,
    code,
  });
});

/* Launch */
const port = 8080;
app.listen(port, () => {
  console.log(
    `[LAUNCHED] Whisker Private API launched at http://localhost:${port}`
  );
  if (isUiEnabled()) {
    console.log(
      `[LAUNCHED] Troubleshooting UI at http://localhost:${port}/ui (set UI_ENABLED=false to disable)`
    );
  } else {
    console.log(
      "[LAUNCHED] Troubleshooting UI is disabled (UI_ENABLED=false)."
    );
  }
  if (isDebugEnabled()) {
    console.log(
      "[DEBUG] Debug logging is on. Each upstream request logs its method, URL, status, timing, and the full JSON body. Secrets such as x-wl-api-key are masked. GET / returns the Home Assistant payload before the extra account-scoped swagger reads finish. GET /debug/raw returns those payloads. GET /upstream lists every documented GET, and GET /upstream/<path> calls one. The Home Assistant response on GET / is unchanged."
    );
  }
});

export default app;
