// Usable on the server and in the browser

// The API sends listing media as paths on its own host ("/storage/…").
// Absolute URLs are kept as they are
export function mediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (/^https?:\/\//.test(url)) return url;

  const base = process.env.NEXT_PUBLIC_API_URL;
  if (!base) return url;
  return new URL(url, new URL(base).origin).toString();
}
