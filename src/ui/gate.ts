/** Troubleshooting UI is on unless UI is false, 0, no, or off. */
export function isUiEnabled(): boolean {
  const raw = (process.env.UI ?? "").trim().toLowerCase();
  return raw !== "false" && raw !== "0" && raw !== "no" && raw !== "off";
}
