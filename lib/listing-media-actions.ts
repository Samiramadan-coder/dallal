"use server";

import { updateTag } from "next/cache";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { LISTINGS_TAG } from "@/lib/api/listings";
import { toId, toMode, writeHeaders, type ListingMode } from "@/lib/listing-mode";
import type { Listing } from "@/types/listing";

// A listing's photos and video. The first photo is the cover. Photos:
// JPEG / PNG / WebP ≤ 10 MB (the API strips EXIF / GPS); one video: MP4 /
// MOV ≤ 50 MB. Per listing: individuals 10 photos, Gold 20 + video, Diamond
// VIP 30 + video (422 plan_limit). Each answers the updated listing

type Saved = { listing: Listing; message: string | null };
type Result = Promise<ActionResult<Saved>>;
type Response = { data: Listing | null; message: string | null };

const UPLOAD_TIMEOUT = 120_000;

async function send(
  mode: ListingMode,
  listingId: number,
  request: (path: string, headers: HeadersInit) => Promise<Response>,
): Result {
  return runAction(async () => {
    const headers = await writeHeaders(toMode(mode));
    const res = await request(`/v1/listings/${toId(listingId, "listing")}/media`, headers);
    updateTag(LISTINGS_TAG);
    return { listing: res.data as Listing, message: res.message ?? null };
  });
}

// One file per call, under `file`
export async function addListingMedia(mode: ListingMode, listingId: number, formData: FormData): Result {
  return send(mode, listingId, (path, headers) =>
    api.post<Response>(path, formData, { headers, timeout: UPLOAD_TIMEOUT }),
  );
}

// Every media id, in the new order
export async function reorderListingMedia(mode: ListingMode, listingId: number, ids: number[]): Result {
  return send(mode, listingId, (path, headers) =>
    api.put<Response>(`${path}/order`, { ids: ids.map((id) => toId(id, "media")) }, { headers }),
  );
}

export async function deleteListingMedia(mode: ListingMode, listingId: number, mediaId: number): Result {
  return send(mode, listingId, (path, headers) =>
    api.delete<Response>(`${path}/${toId(mediaId, "media")}`, undefined, { headers }),
  );
}
