import "server-only";

import { cookies } from "next/headers";

import { LOCATION_COOKIE, parseLocation } from "@/lib/location-cookie";

// Where the visitor is, if they shared it (see hook/use-geolocation)
export async function getLocation() {
  return parseLocation((await cookies()).get(LOCATION_COOKIE)?.value);
}
