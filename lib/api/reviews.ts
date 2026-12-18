import "server-only";

import { unstable_rethrow } from "next/navigation";

import type { ReviewList, ReviewSort } from "@/types/review";

import { api } from "./client";

// A store's visible reviews (the API leaves out the ones an admin hid) with
// the summary. Public. null = couldn't be loaded, never shown as an empty list
export async function getStoreReviews(
  storeId: number,
  { sort, page }: { sort?: ReviewSort; page?: number },
): Promise<ReviewList | null> {
  try {
    const res = await api.get<{ data: ReviewList }>(`/v1/stores/${storeId}/reviews`, {
      query: { sort, page },
    });
    return res.data;
  } catch (error) {
    // A 401 redirects to sign-in
    unstable_rethrow(error);
    console.error("[reviews] failed to load the store's reviews", error);
    return null;
  }
}
