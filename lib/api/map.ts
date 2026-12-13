import "server-only";

import { unstable_rethrow } from "next/navigation";

import { api, type QueryParams, type RequestOptions } from "./client";
import { NotFoundError, UnauthorizedError } from "./errors";
import type { MapBranches, MapCard, MapEvent } from "@/types/map";

// The most events the API takes in one call
export const MAP_EVENTS_LIMIT = 200;

// Guests can use the map, but a signed-in user's token is still sent (for
// is_following and analytics). An expired one must not send them to sign-in
async function asUserOrGuest<T>(
  request: (options: RequestOptions) => Promise<T>,
): Promise<T> {
  try {
    return await request({ skipAuthRedirect: true, cache: "no-store" });
  } catch (error) {
    if (!(error instanceof UnauthorizedError)) throw error;
    return request({ auth: false, cache: "no-store" });
  }
}

// Never cached: open_now changes during the day. null = the call failed
export async function getMapBranches(
  query: QueryParams,
): Promise<MapBranches | null> {
  try {
    const res = await api.get<{ data: MapBranches }>("/v1/map/branches", {
      query,
      auth: false,
      cache: "no-store",
    });
    return res.data;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[map] failed to load the branches", error);
    return null;
  }
}

// null = the branch isn't on the map (any more)
export async function getMapCard(
  branchId: number,
  location: { lat: number; lng: number } | null,
): Promise<MapCard | null> {
  try {
    const res = await asUserOrGuest((options) =>
      api.get<{ data: MapCard }>(`/v1/map/branches/${branchId}/card`, {
        ...options,
        query: { lat: location?.lat, lng: location?.lng },
      }),
    );
    return res.data;
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
}

export async function sendMapEvents(events: MapEvent[]) {
  await asUserOrGuest((options) =>
    api.post("/v1/map/events", { events }, { ...options, locale: "en" }),
  );
}
