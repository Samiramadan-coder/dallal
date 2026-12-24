"use server";

import { api, type RequestOptions } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { getCities } from "@/lib/api/global";
import { toId } from "@/lib/listing-mode";
import type { MeetingPlace } from "@/types/meeting-place";

// Public and the same for everyone: cached for five minutes
const PUBLIC: RequestOptions = { auth: false, next: { revalidate: 300, tags: ["meeting-places"] } };

function countryCode(country: unknown): string {
  if (typeof country !== "string" || !/^[a-z]{2}$/i.test(country)) throw new Error("Invalid country");
  return country.toUpperCase();
}

// The country's cities, for the picker
export async function listMeetingCities(country: unknown): Promise<ActionResult<{ id: number; name: string }[]>> {
  return runAction(async () => {
    const cities = await getCities(countryCode(country));
    return cities.map(({ id, name }) => ({ id, name }));
  });
}

// GET /countries/{code}/cities/{city_id}/meeting-places (DH-125): suggested
// places to meet in a city (gold souk, bank branch, mall), active only
export async function listMeetingPlaces(country: unknown, cityId: unknown): Promise<ActionResult<MeetingPlace[]>> {
  return runAction(async () => {
    const res = await api.get<{ data: MeetingPlace[] }>(
      `/v1/countries/${countryCode(country)}/cities/${toId(Number(cityId), "city")}/meeting-places`,
      PUBLIC,
    );
    return res.data ?? [];
  });
}
