"use server";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { toId, writeHeaders } from "@/lib/listing-mode";

// The store answers a review, once. Failures carry the API's code:
// already_replied (422), store_role (403, a viewer)

const MAX_TEXT = 1000;

export async function replyToReview(
  reviewId: number,
  text: string,
): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    // Action arguments come from the client
    const reply = String(text ?? "").trim().slice(0, MAX_TEXT);
    if (!reply) throw new Error("Empty reply");

    const res = await api.post<{ data: unknown; message: string | null }>(
      `/v1/reviews/${toId(reviewId, "review")}/reply`,
      { text: reply },
      // Only the store's members who can sell reply; the API checks it too
      { headers: await writeHeaders("store") },
    );
    return { message: res.message ?? null };
  });
}
