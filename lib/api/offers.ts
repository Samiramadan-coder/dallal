import "server-only";

import { unstable_rethrow } from "next/navigation";

import { readHeaders } from "@/lib/listing-mode";
import type { ListingOffer, ListingOfferList } from "@/types/listing-offer";

import { api } from "./client";

// The deals behind a page of offers, once accepted
export function dealIds(offers: ListingOffer[] | undefined): number[] {
  return (offers ?? []).flatMap((offer) => (offer.deal_id ? [offer.deal_id] : []));
}

// The signed-in user's offers: sent as a buyer, or received on their own
// listings in the individual market. Per user, never cached.
// null = couldn't be loaded, never shown as an empty list
export async function getMyOffers({
  status,
  page,
  side = "sent",
}: {
  status?: string;
  page?: number;
  side?: "sent" | "received";
}): Promise<ListingOfferList | null> {
  try {
    const res = await api.get<{ data: ListingOfferList }>("/v1/my/offers", {
      headers: await readHeaders("personal"),
      query: { side, status, page },
    });
    return res.data;
  } catch (error) {
    // A 401 redirects to sign-in
    unstable_rethrow(error);
    console.error("[offers] failed to load the offers", error);
    return null;
  }
}

// The offers on the managed store's listings, as the seller
export async function getStoreOffers({
  status,
  page,
}: {
  status?: string;
  page?: number;
}): Promise<ListingOfferList | null> {
  try {
    const res = await api.get<{ data: ListingOfferList }>("/v1/my/offers", {
      headers: await readHeaders("store"),
      query: { side: "received", status, page },
    });
    return res.data;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[offers] failed to load the store's offers", error);
    return null;
  }
}
