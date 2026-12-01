import express from "express";
import { Request, Response } from "express";
import cors from "cors";
import "dotenv/config";
import { HttpError } from "./utils/utils";
import { isDebugEnabled } from "./utils/debug";

import controllers from "./controllers";
const app = express();

/* Launch */
app.listen(8080, () => {
  console.log(
    `[LAUNCHED] Whisker Private API launched at http://localhost:8080`
  );
  if (isDebugEnabled()) {
    console.log(
      "[DEBUG] Debug logging is on. Each upstream request logs its method, URL, status, timing, and the full JSON body. Secrets such as x-wl-api-key are masked. GET / also fetches the account-scoped swagger reads. GET /debug/raw returns those payloads. GET /upstream lists every documented GET, and GET /upstream/<path> calls one. The Home Assistant response on GET / is unchanged."
    );
  }
});

/* Middlewares */
app.use(express.json());
app.use(cors());
app.use(controllers);

app.use((err: any, _req: Request, res: Response, _next: Function) => {
  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      error: true,
      message: err.errMessage,
      code: err.statusCode,
    });
  } else {
    res.status(500).json({
      error: true,
      message: err.message || "5xx server error",
      code: 500,
    });
  }
});

export default app;
