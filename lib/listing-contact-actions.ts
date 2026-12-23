"use server";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";

type Sent = { message: string | null };

// Action arguments come from the client: keep the path segment safe
function toListingId(listingId: number): number {
  if (!Number.isInteger(listingId) || listingId <= 0) {
    throw new Error("Invalid listing");
  }
  return listingId;
}

// Offers a fixed amount: the total for `quantity` pieces (a store's listing
// can have several). The API opens (or reuses) the chat with the seller and
// posts it there. Refused with 422 for your own listing, while an offer of
// yours is still open, or quantity_unavailable (data.available) when fewer
// pieces are left
export async function sendOffer(
  listingId: number,
  amount: number,
  note: string,
  quantity = 1,
): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    const res = await api.post<Sent>(`/v1/listings/${toListingId(listingId)}/offers`, {
      amount,
      quantity: Number.isInteger(quantity) && quantity > 0 ? quantity : 1,
      note: note.trim() || undefined,
    });
    return { message: res?.message ?? null };
  });
}
