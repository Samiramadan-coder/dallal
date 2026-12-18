"use server";

import { updateTag } from "next/cache";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { LISTINGS_TAG } from "@/lib/api/listings";
import { toId, toMode, writeHeaders, type ListingMode } from "@/lib/listing-mode";
import type { Listing, ListingDraftInput, ListingUpdate } from "@/types/listing";

// One listing's lifecycle: draft → publish → pause / resume / renew →
// mark sold, and delete. `mode` picks who acts (see lib/listing-mode): the
// managed store or the user. Each answers the updated listing and the API's
// message; public listing reads are refreshed too.
// Failures carry the API's code: 403 merchant_only (an individual in a
// merchant category), 422 plan_limit (with upgrade_to), 422 price_cap (the
// individual market's cap); field errors as "attributes.<key>"

type Saved = { listing: Listing; message: string | null };
type Result = Promise<ActionResult<Saved>>;
type Response = { data: Listing; message: string | null };

// id null = the collection (POST /listings). Ids are checked inside
// runAction, so a bad one comes back as a failure, not a thrown error
async function send(
  mode: ListingMode,
  method: "post" | "put",
  id: number | null,
  action = "",
  body: unknown = {},
): Result {
  return runAction(async () => {
    const headers = await writeHeaders(toMode(mode));
    const path = id === null ? "" : `/${toId(id, "listing")}${action}`;
    const res = await api[method]<Response>(`/v1/listings${path}`, body, { headers });
    updateTag(LISTINGS_TAG);
    return { listing: res.data, message: res.message ?? null };
  });
}

// Attributes use the catalog's field keys; weights as { value, unit }. A
// store's usual making charge fills a gold listing without one
export async function createListingDraft(mode: ListingMode, input: ListingDraftInput): Result {
  return send(mode, "post", null, "", input);
}

// Same body as the draft, without the category
export async function updateListing(mode: ListingMode, id: number, update: ListingUpdate): Result {
  return send(mode, "put", id, "", update);
}

// Needs a photo and the required fields. Answers active, or under_review
// with review_reasons
export async function publishListing(mode: ListingMode, id: number): Result {
  return send(mode, "post", id, "/publish");
}

// The lab certificate of the material (prayer beads), one file under `file`
export async function addMaterialCertificate(mode: ListingMode, id: number, formData: FormData): Result {
  return send(mode, "post", id, "/certificate", formData);
}

export async function removeMaterialCertificate(mode: ListingMode, id: number): Result {
  return runAction(async () => {
    const headers = await writeHeaders(toMode(mode));
    const res = await api.delete<Response>(
      `/v1/listings/${toId(id, "listing")}/certificate`,
      undefined,
      { headers },
    );
    updateTag(LISTINGS_TAG);
    return { listing: res.data, message: res.message ?? null };
  });
}

export async function pauseListing(mode: ListingMode, id: number): Result {
  return send(mode, "post", id, "/pause");
}

export async function resumeListing(mode: ListingMode, id: number): Result {
  return send(mode, "post", id, "/resume");
}

// After 90 days without renewing, a listing expires
export async function renewListing(mode: ListingMode, id: number): Result {
  return send(mode, "post", id, "/renew");
}

// Sold once none is left. The API validates the quantity
export async function markListingSold(mode: ListingMode, id: number, quantity = 1): Result {
  return send(mode, "post", id, "/mark-sold", { quantity });
}

export async function deleteListing(
  mode: ListingMode,
  id: number,
): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    const headers = await writeHeaders(toMode(mode));
    const res = await api.delete<{ message: string | null }>(
      `/v1/listings/${toId(id, "listing")}`,
      undefined,
      { headers },
    );
    updateTag(LISTINGS_TAG);
    return { message: res?.message ?? null };
  });
}
