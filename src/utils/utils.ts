/* Error Builder */
class HttpError {
  statusCode: number;
  errMessage: string;

  constructor(statusCode: number, errMessage: string) {
    this.statusCode = statusCode;
    this.errMessage = errMessage;
  }
}

let GlobalVars = {
  api: "https://api.wskr.io/api/v1",
};

/** Origin that serves GlobalVars.api, without the /api/v1 suffix. */
function apiOrigin(): string {
  const api = GlobalVars.api.replace(/\/+$/, "");
  const marker = "/api/v1";
  if (api.endsWith(marker)) {
    return api.slice(0, -marker.length);
  }
  return api;
}

export { HttpError, GlobalVars, apiOrigin };
