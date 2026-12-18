import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import { readHeaders, type ListingMode } from "@/lib/listing-mode";
import type { Boost, BoostContext, BoostPrices } from "@/types/boost";

import { getMySubscription } from "./billing";
import { api } from "./client";
import { getCountryCode } from "./selected-country";

// Public prices in the browse country's currency. null when the API fails,
// and the Boost button is left out
export const getBoostPrices = cache(async (): Promise<BoostPrices | null> => {
  try {
    const country = (await getCountryCode()).toUpperCase();
    const res = await api.get<{ data: BoostPrices }>("/v1/boosts/prices", {
      auth: false,
      query: { country },
      next: { revalidate: 300 },
    });
    return res.data?.boosts?.length ? res.data : null;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[boosts] failed to load the prices", error);
    return null;
  }
});

const MAX_PAGES = 5;

// The boosts running now (store's or personal, by mode), newest first, so
// the first one of a listing is its latest. Empty when the API fails
export const getActiveBoosts = cache(async (mode: ListingMode): Promise<Boost[]> => {
  try {
    const headers = await readHeaders(mode);
    const boosts: Boost[] = [];
    for (let page = 1; page <= MAX_PAGES; page++) {
      const res = await api.get<{ data: { data: Boost[]; meta: { last_page: number } } }>(
        "/v1/my/boosts",
        { cache: "no-store", headers, query: { status: "active", page } },
      );
      boosts.push(...(res.data?.data ?? []));
      if (page >= (res.data?.meta?.last_page ?? 1)) break;
    }
    return boosts;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[boosts] failed to load my boosts", error);
    return [];
  }
});

// The prices and, for a store, its credits left this month. null = no prices
export async function getBoostContext(
  mode: ListingMode,
  storeId: number | null,
): Promise<BoostContext | null> {
  const [prices, sub] = await Promise.all([
    getBoostPrices(),
    mode === "store" && storeId ? getMySubscription(storeId) : null,
  ]);
  if (!prices) return null;
  return { prices, credits: sub?.credits ?? null };
}
