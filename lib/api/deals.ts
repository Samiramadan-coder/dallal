import "server-only";

import { unstable_rethrow } from "next/navigation";

import { readHeaders, type ListingMode } from "@/lib/listing-mode";
import type { PageMeta } from "@/types/listing";
import type { ListingDeal } from "@/types/deal";

import { api } from "./client";

type DealPage = { side: string; data: (ListingDeal | { kind: string; id: number })[]; meta: PageMeta };

// Newest first, so the deals of a page of offers sit on the first pages
const MAX_PAGES = 5;

// The listing deals behind these offers, by deal id. There is no single-deal
// endpoint, so it reads /v1/my/deals until it found them all. Personal: the
// buyer's side; store: the managed store's sales. Per user, never cached.
// A deal it couldn't load is just missing: the offer row shows without it
// side: the personal user's deals as a buyer by default; "selling" for their
// own listings. The store only sells
export async function getListingDeals(
  mode: ListingMode,
  ids: number[],
  as: "buyer" | "seller" = mode === "personal" ? "buyer" : "seller",
): Promise<Map<number, ListingDeal>> {
  const deals = new Map<number, ListingDeal>();
  const wanted = new Set(ids);
  if (wanted.size === 0) return deals;

  try {
    const headers = await readHeaders(mode);
    const side = as === "buyer" ? "buying" : "selling";
    for (let page = 1; page <= MAX_PAGES; page++) {
      const res = await api.get<{ data: DealPage }>("/v1/my/deals", { headers, query: { side, page } });
      for (const deal of res.data.data) {
        if (deal.kind === "listing" && wanted.has(deal.id)) deals.set(deal.id, deal as ListingDeal);
      }
      if (deals.size === wanted.size || page >= res.data.meta.last_page) break;
    }
  } catch (error) {
    // A 401 redirects to sign-in
    unstable_rethrow(error);
    console.error("[deals] failed to load the listing deals", error);
  }
  return deals;
}
