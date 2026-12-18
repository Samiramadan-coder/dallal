"use server";

import { updateTag } from "next/cache";

import { actingAs } from "@/lib/active-store";
import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { getBulkUpload, LISTINGS_TAG } from "@/lib/api/listings";
import { toId } from "@/lib/listing-mode";
import { requireStore } from "@/lib/store-session";
import { OWNER_ONLY, STORE_EDITORS, type StoreRole } from "@/types/my-store";
import type {
  BulkActionInput,
  BulkActionResult,
  BulkUpload,
  ListingsApiToken,
} from "@/types/listing";
import { BULK_ACTIONS } from "@/types/listing";

// The dashboard's tools for many listings at once, always as the managed
// store (taken from the session, never from the client)

type Answer<T> = { data: T; message: string | null };
type Result<T> = Promise<ActionResult<Answer<T>>>;

async function store(roles: readonly StoreRole[]) {
  const { store } = await requireStore(roles);
  return { base: `/v1/my/stores/${store.id}`, headers: actingAs(store.id) };
}

function answer<T>(res: { data: T; message?: string | null }): Answer<T> {
  return { data: res.data, message: res.message ?? null };
}

// Multipart: file (xlsx / csv ≤ 10 MB, up to 5,000 rows), category, optional
// photos (a zip of SKU.jpg, SKU-2.jpg…), publish (1 publishes rows with a
// photo; 0 makes drafts). The rows are checked in the background: poll
// refreshBulkUpload until it's previewed
export async function uploadBulkListings(formData: FormData): Result<BulkUpload> {
  return runAction(async () => {
    const { base, headers } = await store(STORE_EDITORS);
    const res = await api.post<Answer<BulkUpload>>(`${base}/bulk-uploads`, formData, {
      headers,
      timeout: 120_000,
    });
    return answer(res);
  });
}

// For polling from the client. null = not found
export async function refreshBulkUpload(uploadId: number): Promise<ActionResult<BulkUpload | null>> {
  return runAction(() => getBulkUpload(toId(uploadId, "upload")));
}

// Creates the valid rows' listings in the background; the report then shows
// on the upload
export async function confirmBulkUpload(uploadId: number): Result<BulkUpload> {
  return runAction(async () => {
    const { base, headers } = await store(STORE_EDITORS);
    const res = await api.post<Answer<BulkUpload>>(
      `${base}/bulk-uploads/${toId(uploadId, "upload")}/confirm`,
      {},
      { headers },
    );
    updateTag(LISTINGS_TAG);
    return answer(res);
  });
}

// making (per gram, live gold), price or price_percent (fixed prices) with a
// value; pause, resume or delete. Answers what was done and what was
// skipped, with the reason
export async function runBulkAction(input: BulkActionInput): Result<BulkActionResult> {
  return runAction(async () => {
    if (!BULK_ACTIONS.includes(input.action)) throw new Error("Invalid bulk action");
    const { base, headers } = await store(STORE_EDITORS);
    const res = await api.post<Answer<BulkActionResult>>(
      `${base}/listings/bulk`,
      { ids: input.ids.map((id) => toId(id, "listing")), action: input.action, value: input.value },
      { headers },
    );
    updateTag(LISTINGS_TAG);
    return answer(res);
  });
}

// Owner of a Diamond VIP store (422 plan_limit otherwise). The token acts as
// the store on the listings endpoints only. Shown once: a new one revokes
// the old
export async function createListingsApiToken(): Result<ListingsApiToken> {
  return runAction(async () => {
    const { base, headers } = await store(OWNER_ONLY);
    const res = await api.post<Answer<ListingsApiToken>>(`${base}/api-token`, {}, { headers });
    return answer(res);
  });
}

export async function revokeListingsApiToken(): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    const { base, headers } = await store(OWNER_ONLY);
    const res = await api.delete<{ message: string | null }>(`${base}/api-token`, undefined, {
      headers,
    });
    return { message: res?.message ?? null };
  });
}
