"use server";

import { updateTag } from "next/cache";
import { getLocale } from "next-intl/server";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { LISTINGS_TAG } from "@/lib/api/listings";
import { getCountryCode } from "@/lib/api/selected-country";
import { boostResultHref } from "@/lib/boost";
import { localizePath } from "@/lib/auth-routes";
import { toId, toMode, writeHeaders, type ListingMode } from "@/lib/listing-mode";
import { isBoostType, type Boost, type BoostPayWith } from "@/types/boost";

const PAY_WITH: readonly string[] = ["credits", "free_featured", "card"];

type Response = {
  data: { boost: Boost; checkout_url?: string | null } | null;
  message: string | null;
};

// The absolute /checkout/result URL in the user's language and country, for
// the gateway to send them back to. Null without NEXT_PUBLIC_SITE_URL
async function returnUrl(listing: number, type: string, mode: ListingMode) {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!site || !isBoostType(type)) return null;
  const [locale, country] = await Promise.all([getLocale(), getCountryCode()]);
  return new URL(localizePath(boostResultHref(listing, type, mode), locale, country), site).toString();
}

// Boosts an active listing. credits / free_featured start at once; card
// answers checkoutUrl (the gateway's page) and starts when paid. Failures
// carry the API's message (not enough credits, no free Featured left, …).
// Not refundable once started
export async function boostListing(
  mode: ListingMode,
  listingId: number,
  type: string,
  payWith: BoostPayWith,
): Promise<ActionResult<{ checkoutUrl: string | null; message: string | null }>> {
  return runAction(async () => {
    // Action arguments come from the client
    if (!isBoostType(type) || !PAY_WITH.includes(payWith)) throw new Error("Invalid boost");
    const id = toId(listingId, "listing");
    const headers = await writeHeaders(toMode(mode));
    const url = payWith === "card" ? await returnUrl(id, type, mode) : null;

    const res = await api.post<Response>(
      `/v1/listings/${id}/boost`,
      { type, pay_with: payWith, ...(url && { return_url: url }) },
      { headers },
    );
    updateTag(LISTINGS_TAG);
    return { checkoutUrl: res.data?.checkout_url ?? null, message: res.message ?? null };
  });
}
