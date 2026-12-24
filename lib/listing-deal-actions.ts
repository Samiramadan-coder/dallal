"use server";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { toId, toMode, writeHeaders } from "@/lib/listing-mode";
import type { ListingMode } from "@/types/listing";
import { MAX_CANCEL_REASON } from "@/types/deal";

// The seller's steps on a reserved listing deal: as the managed store, or a
// person on their own listing (mode "personal").
// Failures carry the API's code: seller_only, deal_step

type Result = Promise<ActionResult<{ message: string | null }>>;

function send(
  dealId: number,
  step: "mark-sold" | "cancel-reservation",
  mode: ListingMode,
  body: () => object = () => ({}),
): Result {
  return runAction(async () => {
    const res = await api.post<{ message: string | null }>(`/v1/deals/${toId(dealId, "deal")}/${step}`, body(), {
      headers: await writeHeaders(toMode(mode)),
    });
    return { message: res?.message ?? null };
  });
}

// The reserved quantity is sold; the buyer then has 7 days to confirm
export async function markDealSold(dealId: number, mode: ListingMode = "store"): Result {
  return send(dealId, "mark-sold", mode);
}

// The listing is active again. The buyer sees the reason in the chat
export async function cancelReservation(dealId: number, reason: string, mode: ListingMode = "store"): Result {
  return send(dealId, "cancel-reservation", mode, () => {
    // Action arguments come from the client
    const text = typeof reason === "string" ? reason.trim() : "";
    if (!text || text.length > MAX_CANCEL_REASON) throw new Error("Invalid reason");
    return { reason: text };
  });
}
