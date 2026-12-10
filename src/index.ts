import express from "express";
import { Request, Response } from "express";
import cors from "cors";
import "dotenv/config";
import { isUiEnabled } from "./ui/gate";
import { configuredSecrets, isDebugEnabled, redactString } from "./utils/debug";
import { requestLog } from "./utils/requestLog";
import { recordError } from "./utils/trace";
import { HttpError } from "./utils/utils";

import controllers from "./controllers";
const app = express();

app.use(express.json());
app.use(cors());
app.use(requestLog);
app.use(controllers);

app.use((err: any, _req: Request, res: Response, _next: Function) => {
  const message = redactString(
    String(err?.message || err?.errMessage || "5xx server error"),
    configuredSecrets()
  );
  recordError("express", message);
  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      error: true,
      message: redactString(err.errMessage, configuredSecrets()),
      code: err.statusCode,
    });
  } else {
    res.status(500).json({
      error: true,
      message,
      code: 500,
    });
  }
});

app.listen(8080, () => {
  console.log(
    `[LAUNCHED] Whisker Private API launched at http://localhost:8080`
  );
  if (isUiEnabled()) {
    console.log(
      "[UI] Troubleshooting UI at http://localhost:8080/ui . Set UI=false to disable it. DEBUG is separate: it controls console logs, GET /debug/raw, and the extra swagger reads. The UI works with DEBUG off and does not change GET /."
    );
  } else {
    console.log(
      "[UI] Troubleshooting UI is disabled (UI=false). GET / is unchanged."
    );
  }
  if (isDebugEnabled()) {
    console.log(
      "[DEBUG] Debug logging is on. Each upstream request logs its method, URL, status, timing, and the full JSON body. Secrets such as x-wl-api-key are masked. GET / also starts the account-scoped swagger reads after the response is sent. GET /debug/raw returns those payloads. GET /upstream lists every documented GET, and GET /upstream/<path> calls one. The Home Assistant response on GET / is unchanged."
    );
  }
});

export default app;
