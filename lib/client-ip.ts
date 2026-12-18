// The visitor's IP as reported by the hosting proxy / CDN in front of Next.
// Shared by the proxy and the API client, so it stays free of `server-only`
export function clientIpFrom(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim() || null;
  return headers.get("x-real-ip");
}
