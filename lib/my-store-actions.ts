"use server";

import { updateTag } from "next/cache";

import { api } from "@/lib/api/client";
import { STORES_TAG } from "@/lib/api/stores";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { requireStore } from "@/lib/store-session";
import { actingAs } from "@/lib/active-store";
import { STORE_EDITORS } from "@/types/my-store";
import type {
  BranchInput,
  CollectionInput,
  MakingDefaultInput,
  StoreUpdate,
} from "@/types/my-store";

// Store management for the owner and managers. The store comes from the session,
// never from the client; the API checks the role on every request. Each
// answers the API's message; the page reloads its data (router.refresh) and
// the public store page is refreshed too.
// Failures carry the API's code: 422 plan_limit (with upgrade_to) for
// branches, collections_limit for a 4th collection

type Message = { message: string | null };
type Result = Promise<ActionResult<Message>>;


// Action arguments come from the client: keep path segments safe
function toId(id: number, what: string): number {
  if (!Number.isInteger(id) || id <= 0) throw new Error(`Invalid ${what}`);
  return id;
}

type Method = "post" | "put" | "delete";

async function send(method: Method, path: string, body?: unknown, timeout?: number): Result {
  return runAction(async () => {
    // Owner and manager; the API checks it too
    const { store } = await requireStore(STORE_EDITORS);
    const url = `/v1/my/stores/${store.id}${path}`;
    const headers = actingAs(store.id);
    const res =
      method === "delete"
        ? await api.delete<Message>(url, { headers })
        : await api[method]<Message>(url, body, { timeout, headers });
    updateTag(STORES_TAG);
    return { message: res?.message ?? null };
  });
}

// Text fields only; send just what changed. 422 on slug when it's taken
export async function updateStore(update: StoreUpdate): Result {
  return send("put", "", update);
}

// logo, cover, photos[] with photo_kinds[] (inside / outside) and
// remove_photos[] (from photo_paths), as multipart
export async function updateStoreMedia(formData: FormData): Result {
  return send("post", "", formData, 60_000);
}

// Pending review until our team approves it. A FormData carries the
// exterior_photo
export async function addBranch(input: BranchInput | FormData): Result {
  return send("post", "/branches", input, input instanceof FormData ? 60_000 : undefined);
}

// Hours and phone apply at once; a new address, pin, city or photo goes back
// to review
export async function updateBranch(branchId: number, input: Partial<BranchInput>): Result {
  return send("put", `/branches/${toId(branchId, "branch")}`, input);
}

// Not the main branch
export async function deleteBranch(branchId: number): Result {
  return send("delete", `/branches/${toId(branchId, "branch")}`);
}

// Adds or updates by category + type + karat; the others stay
export async function saveMakingDefaults(defaults: MakingDefaultInput[]): Result {
  return send("put", "/making-defaults", { defaults });
}

export async function deleteMakingDefault(id: number): Result {
  return send("delete", `/making-defaults/${toId(id, "making charge")}`);
}

// Up to 3 (422 collections_limit)
export async function addCollection(input: CollectionInput): Result {
  return send("post", "/collections", input);
}

export async function updateCollection(id: number, input: Partial<CollectionInput>): Result {
  return send("put", `/collections/${toId(id, "collection")}`, input);
}

export async function deleteCollection(id: number): Result {
  return send("delete", `/collections/${toId(id, "collection")}`);
}
