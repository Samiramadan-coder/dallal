"use server";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { toId, writeHeaders } from "@/lib/listing-mode";
import { GOLD_ESTIMATE_CATEGORIES } from "@/lib/sell-form/fields";
import type { ListingAttributes } from "@/types/listing";
import type { CityCoverage, SellDeal, SellEstimate, SellRequest } from "@/types/sell-request";

// Selling to stores, as the user (never as a store). Failures carry the API's
// code: kyc_required, sell_requests_limit, no_merchants_in_city,
// not_cancellable, sell_request_closed, offer_not_active; field errors as
// "fields.<key>"

type Response<T> = { data: T; message: string | null };

const UPLOAD_TIMEOUT = 120_000;

export async function sendSellRequest(
  formData: FormData,
): Promise<ActionResult<{ request: SellRequest; message: string | null }>> {
  return runAction(async () => {
    const res = await api.post<Response<SellRequest>>("/v1/sell-requests", formData, {
      headers: await writeHeaders("personal"),
      timeout: UPLOAD_TIMEOUT,
    });
    return { request: res.data, message: res.message ?? null };
  });
}

export async function cancelSellRequest(id: number): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    const res = await api.post<Response<SellRequest>>(
      `/v1/my/sell-requests/${toId(id, "sell request")}/cancel`,
      {},
      { headers: await writeHeaders("personal") },
    );
    return { message: res.message ?? null };
  });
}

// Opens a chat and a deal with the store; the other offers are turned down
export async function chooseSellOffer(
  id: number,
  offerId: number,
): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    const res = await api.post<Response<SellDeal>>(
      `/v1/my/sell-requests/${toId(id, "sell request")}/offers/${toId(offerId, "offer")}/accept`,
      {},
      { headers: await writeHeaders("personal") },
    );
    return { message: res.message ?? null };
  });
}

// Today's gold value of the piece before sending (gold jewellery and bullion).
// Fields are the form's attributes as POST /v1/sell-requests takes them
export async function estimateSellRequest(
  category: string,
  fields: ListingAttributes,
): Promise<ActionResult<SellEstimate>> {
  return runAction(async () => {
    // Action arguments come from the client
    if (!GOLD_ESTIMATE_CATEGORIES.has(category)) throw new Error("Invalid category");
    if (!fields || typeof fields !== "object" || Array.isArray(fields)) throw new Error("Invalid fields");

    const res = await api.post<Response<SellEstimate>>(
      "/v1/sell-requests/estimate",
      { category, fields },
      { headers: await writeHeaders("personal") },
    );
    return res.data;
  });
}

// How many stores of the city buy the category
export async function getCityCoverage(
  cityId: number,
  category: string,
): Promise<ActionResult<CityCoverage>> {
  return runAction(async () => {
    const res = await api.get<Response<CityCoverage>>("/v1/sell-requests/city-coverage", {
      headers: await writeHeaders("personal"),
      query: { city: toId(cityId, "city"), category: String(category) },
    });
    return res.data;
  });
}
