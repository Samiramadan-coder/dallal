"use server";

import { actingAs } from "@/lib/active-store";
import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { toId } from "@/lib/listing-mode";
import { requireStore } from "@/lib/store-session";
import { OFFER_MAKERS } from "@/types/my-store";
import { PRICE_REASONS, type PriceReason } from "@/types/sell-request";

// The store's steps on a deal, after checking the piece. Failures carry the
// API's code: store_only, price_reason_required, deal_step

type Result = ActionResult<{ message: string | null }>;
type Response = { data: unknown; message: string | null };

async function dealUrl(dealId: number, step: string) {
  const { store } = await requireStore(OFFER_MAKERS);
  return { url: `/v1/deals/${toId(dealId, "deal")}/${step}`, headers: actingAs(store.id) };
}

// Can be set again until purchased. Lower than the offer needs a reason
export async function setFinalPrice(dealId: number, amount: number, reason: PriceReason | null): Promise<Result> {
  return runAction(async () => {
    // Action arguments come from the client
    if (!Number.isInteger(amount) || amount <= 0) throw new Error("Invalid amount");
    if (reason !== null && !PRICE_REASONS.includes(reason)) throw new Error("Invalid reason");

    const { url, headers } = await dealUrl(dealId, "final-price");
    const res = await api.post<Response>(url, { amount, ...(reason && { reason_code: reason }) }, { headers });
    return { message: res.message ?? null };
  });
}

// After the final price: the seller is then asked to confirm
export async function markPurchased(dealId: number): Promise<Result> {
  return runAction(async () => {
    const { url, headers } = await dealUrl(dealId, "purchased");
    const res = await api.post<Response>(url, {}, { headers });
    return { message: res.message ?? null };
  });
}
