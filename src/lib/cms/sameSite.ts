/** Whether a request that changes something came from this site's own pages. */
export function fromHere(request: Request): boolean {
  const origin = request.headers.get("origin"), host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || !URL.canParse(origin)) return false;
  return new URL(origin).host === host && (request.headers.get("sec-fetch-site") ?? "same-origin") === "same-origin";
}
