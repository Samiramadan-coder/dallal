"use server";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { toId, writeHeaders } from "@/lib/listing-mode";

// A buyer's moves on an offer they sent. Failures carry the API's code:
// not_your_turn, counter_limit, offer_not_pending, offer_not_open,
// listing_reserved

type Result = Promise<ActionResult<{ message: string | null }>>;

function act(id: number, move: "accept" | "counter" | "reject" | "withdraw", body: object = {}): Result {
  return runAction(async () => {
    const res = await api.post<{ message: string | null }>(`/v1/offers/${toId(id, "offer")}/${move}`, body, {
      headers: await writeHeaders("personal"),
    });
    return { message: res?.message ?? null };
  });
}

// Takes the seller's counter: reserves the listing at that amount
export async function acceptOffer(id: number): Result {
  return act(id, "accept");
}

export async function counterOffer(id: number, amount: number): Result {
  return act(id, "counter", { amount });
}

export async function rejectOffer(id: number): Result {
  return act(id, "reject");
}

export async function withdrawOffer(id: number): Result {
  return act(id, "withdraw");
}
