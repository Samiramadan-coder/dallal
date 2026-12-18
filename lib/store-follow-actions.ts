"use server";

import { updateTag } from "next/cache";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { STORES_TAG } from "@/lib/api/stores";

type FollowResponse = { data: { followers_count?: number } | null; message: string | null };

// Action arguments come from the client: keep the path segment safe
function toStoreId(storeId: number): number {
  if (!Number.isInteger(storeId) || storeId <= 0) {
    throw new Error("Invalid store");
  }
  return storeId;
}

// Follows (or, with follow = false, unfollows) a store. Needs an account, not
// a verified ID. Answers the store's new followers_count when the API sends it
export async function setStoreFollow(
  storeId: number,
  follow: boolean,
): Promise<ActionResult<{ followersCount: number | null }>> {
  return runAction(async () => {
    const path = `/v1/stores/${toStoreId(storeId)}/follow`;
    const res = follow
      ? await api.post<FollowResponse>(path, {})
      : await api.delete<FollowResponse>(path);

    // The public page is cached with its followers count: show the new one
    // on the next visit
    updateTag(STORES_TAG);
    return { followersCount: res?.data?.followers_count ?? null };
  });
}
