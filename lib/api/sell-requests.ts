import "server-only";

import { cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";

import { readHeaders } from "@/lib/listing-mode";
import { LOCATION_COOKIE, parseLocation } from "@/lib/location-cookie";
import type { SellOffer, SellRequest, SellRequestList } from "@/types/sell-request";

import { api } from "./client";
import { NotFoundError } from "./errors";

// The signed-in user's sell requests. Per user, never cached. A failure is
// reported as such, never as an empty list

export async function getMySellRequests(page?: number): Promise<SellRequestList | null> {
  try {
    const res = await api.get<{ data: SellRequestList }>("/v1/my/sell-requests", {
      headers: await readHeaders("personal"),
      query: { page },
    });
    return res.data;
  } catch (error) {
    // A 401 redirects to sign-in
    unstable_rethrow(error);
    console.error("[sell-requests] failed to load the requests", error);
    return null;
  }
}

// null = not one of mine (404); undefined = couldn't be loaded
export async function getSellRequest(id: number): Promise<SellRequest | null | undefined> {
  try {
    const res = await api.get<{ data: SellRequest }>(`/v1/my/sell-requests/${id}`, {
      headers: await readHeaders("personal"),
    });
    return res.data;
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof NotFoundError) return null;
    console.error(`[sell-requests] failed to load request ${id}`, error);
    return undefined;
  }
}

// Distances are from the visitor when they shared their location, from the
// request's city otherwise
export async function getSellOffers(id: number): Promise<SellOffer[] | null> {
  try {
    const coords = parseLocation((await cookies()).get(LOCATION_COOKIE)?.value);
    const res = await api.get<{ data: { data: SellOffer[] } }>(`/v1/my/sell-requests/${id}/offers`, {
      headers: await readHeaders("personal"),
      query: coords ? { lat: coords.lat, lng: coords.lng } : undefined,
    });
    return res.data.data;
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[sell-requests] failed to load the offers of ${id}`, error);
    return null;
  }
}
