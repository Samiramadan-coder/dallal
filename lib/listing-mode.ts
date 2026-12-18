import "server-only";

import { actingAs } from "@/lib/active-store";
import type { ListingMode } from "@/types/listing";
import { requireStore } from "@/lib/store-session";
import { LISTING_EDITORS } from "@/types/my-store";

// Who a listing request is made as:
// - "store": the store the dashboard manages (merchant categories). Taken
//   from the session, never from the client
// - "personal": the user in the individual market
// Personal requests send the header too: without it the API falls back to
// the mode it remembers, which may be a store
export type { ListingMode };

const PERSONAL: HeadersInit = { "X-Acting-As": "personal" };

// Any role in the store can read its listings
export async function readHeaders(mode: ListingMode): Promise<HeadersInit> {
  if (mode === "personal") return PERSONAL;
  const { store } = await requireStore();
  return actingAs(store.id);
}

// Viewers can't change listings; the API checks it too
export async function writeHeaders(mode: ListingMode): Promise<HeadersInit> {
  if (mode === "personal") return PERSONAL;
  const { store } = await requireStore(LISTING_EDITORS);
  return actingAs(store.id);
}

// Action arguments come from the client: keep path segments safe
export function toId(id: number, what: string): number {
  if (!Number.isInteger(id) || id <= 0) throw new Error(`Invalid ${what}`);
  return id;
}

export function toMode(mode: unknown): ListingMode {
  if (mode !== "personal" && mode !== "store") throw new Error("Invalid mode");
  return mode;
}
