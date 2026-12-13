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

// Offers a fixed amount. The API opens (or reuses) the chat with the seller
// and posts it there. Refused with 422 for your own listing, or while an
// offer of yours is still open
export async function sendOffer(
  listingId: number,
  amount: number,
  note: string,
): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    const res = await api.post<Sent>(`/v1/listings/${toListingId(listingId)}/offers`, {
      amount,
      quantity: 1,
      note: note.trim() || undefined,
    });
    return { message: res?.message ?? null };
  });
}

// Refused with 422 for your own listing, or one you already reported
export async function reportListing(
  listingId: number,
  reason: string,
  text: string,
): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    const res = await api.post<Sent>("/v1/reports", {
      target_type: "listing",
      target_id: toListingId(listingId),
      reason,
      text: text.trim() || undefined,
    });
    return { message: res?.message ?? null };
  });
}
