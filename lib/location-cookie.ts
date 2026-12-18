// The visitor's location, kept only after they allow it, so server renders
// can ask the API for distances. Usable on the server and in the browser

export const LOCATION_COOKIE = "dh_loc";

export type Coordinates = { lat: number; lng: number };

// Two decimals (~1 km) is enough for "nearest", and is remembered for a day
export function locationCookie({ lat, lng }: Coordinates) {
  const value = `${lat.toFixed(2)},${lng.toFixed(2)}`;
  return `${LOCATION_COOKIE}=${value}; path=/; max-age=86400; samesite=lax`;
}

export function parseLocation(value: string | undefined): Coordinates | null {
  const [lat, lng] = decodeURIComponent(value ?? "")
    .split(",")
    .map((part) => (part ? Number(part) : NaN));

  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}
