import { headers } from "next/headers";

// The site's own address, for canonical / hreflang / share-image URLs, which
// search engines require absolute. NEXT_PUBLIC_SITE_URL, else the address
// this request came in on
export async function getSiteUrl(): Promise<URL | undefined> {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return new URL(process.env.NEXT_PUBLIC_SITE_URL);
  }

  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  if (!host) return undefined;
  const proto = requestHeaders.get("x-forwarded-proto") ?? "https";
  return new URL(`${proto.split(",")[0]}://${host.split(",")[0]}`);
}
