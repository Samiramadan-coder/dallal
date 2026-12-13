"use server";

import { unstable_rethrow } from "next/navigation";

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

// Opening a listing while signed in is what adds it to "Recently viewed"
// (the page itself reads it publicly, without the token). Best effort
export async function recordListingView(listingId: number): Promise<void> {
  try {
    await api.get(`/v1/listings/${toListingId(listingId)}`, {
      cache: "no-store",
      skipAuthRedirect: true,
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[saved] failed to record the view of ${listingId}`, error);
  }
}
