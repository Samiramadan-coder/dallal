"use server";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { toId, writeHeaders } from "@/lib/listing-mode";

// The store's moves on an offer it received. Failures carry the API's code:
// not_your_turn, counter_limit, offer_not_pending, listing_reserved

type Result = Promise<ActionResult<{ message: string | null }>>;

function act(id: number, move: "accept" | "counter" | "reject", body: () => object = () => ({})): Result {
  return runAction(async () => {
    const res = await api.post<{ message: string | null }>(`/v1/offers/${toId(id, "offer")}/${move}`, body(), {
      headers: await writeHeaders("store"),
    });
    return { message: res?.message ?? null };
  });
}

// Reserves the listing for the buyer for this many hours (2-48)
export async function acceptReceived(id: number, hours: number): Result {
  return act(id, "accept", () => {
    if (!Number.isInteger(hours) || hours < 2 || hours > 48) throw new Error("Invalid hours");
    return { hours };
  });
}

export async function counterReceived(id: number, amount: number): Result {
  return act(id, "counter", () => {
    if (!Number.isInteger(amount) || amount <= 0) throw new Error("Invalid amount");
    return { amount };
  });
}

export async function declineReceived(id: number): Result {
  return act(id, "reject");
}
