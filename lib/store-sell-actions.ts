"use server";

import { actingAs } from "@/lib/active-store";
import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { toId } from "@/lib/listing-mode";
import { requireStore } from "@/lib/store-session";
import { OFFER_MAKERS } from "@/types/my-store";
import type { SellMyOffer } from "@/types/sell-request";

// The store's offers on sell requests. Failures carry the API's code:
// sell_request_closed, offer_exists, offer_not_active, plan_limit, store_role

export type OfferInput = { amount: number; note: string };

type Result = ActionResult<{ message: string | null }>;
type Response = { data: SellMyOffer; message: string | null };

// Action arguments come from the client
function toBody({ amount, note }: OfferInput) {
  if (!Number.isInteger(amount) || amount <= 0) throw new Error("Invalid amount");
  const text = String(note ?? "").trim().slice(0, 500);
  return { amount, ...(text && { note: text }) };
}

async function offersOf(requestId: number) {
  const { store } = await requireStore(OFFER_MAKERS);
  return {
    url: `/v1/my/stores/${store.id}/sell-requests/${toId(requestId, "sell request")}/offers`,
    headers: actingAs(store.id),
  };
}

export async function makeOffer(requestId: number, input: OfferInput): Promise<Result> {
  return runAction(async () => {
    const { url, headers } = await offersOf(requestId);
    const res = await api.post<Response>(url, toBody(input), { headers });
    return { message: res.message ?? null };
  });
}

export async function changeOffer(requestId: number, offerId: number, input: OfferInput): Promise<Result> {
  return runAction(async () => {
    const { url, headers } = await offersOf(requestId);
    // An empty note clears the old one
    const body = { ...toBody(input), note: String(input.note ?? "").trim().slice(0, 500) };
    const res = await api.put<Response>(`${url}/${toId(offerId, "offer")}`, body, { headers });
    return { message: res.message ?? null };
  });
}

export async function withdrawOffer(requestId: number, offerId: number): Promise<Result> {
  return runAction(async () => {
    const { url, headers } = await offersOf(requestId);
    const res = await api.post<Response>(`${url}/${toId(offerId, "offer")}/withdraw`, {}, { headers });
    return { message: res.message ?? null };
  });
}
