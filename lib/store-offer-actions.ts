"use server";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { toId, toMode, writeHeaders } from "@/lib/listing-mode";
import type { ListingMode } from "@/types/listing";

// The seller's moves on an offer they received: a store's, or a person's on
// their own listing in the individual market (mode "personal"). Failures carry the API's code:
// not_your_turn, counter_limit, offer_not_pending, listing_reserved

type Result = Promise<ActionResult<{ message: string | null }>>;

function act(
  id: number,
  move: "accept" | "counter" | "reject",
  mode: ListingMode,
  body: () => object = () => ({}),
): Result {
  return runAction(async () => {
    const res = await api.post<{ message: string | null }>(`/v1/offers/${toId(id, "offer")}/${move}`, body(), {
      headers: await writeHeaders(toMode(mode)),
    });
    return { message: res?.message ?? null };
  });
}

// Reserves the listing for the buyer for this many hours (2-48)
export async function acceptReceived(id: number, hours: number, mode: ListingMode = "store"): Result {
  return act(id, "accept", mode, () => {
    if (!Number.isInteger(hours) || hours < 2 || hours > 48) throw new Error("Invalid hours");
    return { hours };
  });
}

export async function counterReceived(id: number, amount: number, mode: ListingMode = "store"): Result {
  return act(id, "counter", mode, () => {
    if (!Number.isInteger(amount) || amount <= 0) throw new Error("Invalid amount");
    return { amount };
  });
}

export async function declineReceived(id: number, mode: ListingMode = "store"): Result {
  return act(id, "reject", mode);
}
