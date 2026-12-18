"use server";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { getSavedIds } from "@/lib/api/saved";

// Action arguments come from the client: keep the path segment safe
function toListingId(listingId: number): number {
  if (!Number.isInteger(listingId) || listingId <= 0) {
    throw new Error("Invalid listing");
  }
  return listingId;
}

// Saves (or, with saved = false, removes) a listing
export async function setListingSaved(
  listingId: number,
  saved: boolean,
): Promise<ActionResult> {
  return runAction(async () => {
    const path = `/v1/saved/${toListingId(listingId)}`;
    if (saved) await api.post(path, {});
    else await api.delete(path);
  });
}

export async function loadSavedIds(): Promise<number[]> {
  return getSavedIds();
}
