// What a seller can do with a listing in each status. Usable on the server
// and in the browser. The API has the final word (it answers an error when
// an action doesn't apply); this only decides which buttons to show

import type { ListingStatus } from "@/types/listing";

export type ListingAction = "edit" | "publish" | "pause" | "resume" | "renew" | "markSold" | "delete";

const ACTIONS: Record<ListingStatus, readonly ListingAction[]> = {
  draft: ["edit", "publish", "delete"],
  under_review: ["edit", "delete"],
  // Fix what our team pointed out, then publish again
  rejected: ["edit", "publish", "delete"],
  active: ["edit", "markSold", "pause", "delete"],
  // A buyer is holding it
  reserved: ["markSold", "edit"],
  paused: ["resume", "edit", "delete"],
  expired: ["renew", "edit", "delete"],
  sold: ["delete"],
};

export function actionsFor(status: ListingStatus): readonly ListingAction[] {
  return ACTIONS[status] ?? [];
}

// The tabs of the listings page, in this order. "all" is no ?status=
export const STATUS_TABS = [
  "all",
  "active",
  "draft",
  "under_review",
  "rejected",
  "reserved",
  "paused",
  "expired",
  "sold",
] as const satisfies readonly (ListingStatus | "all")[];

export const STATUS_PARAM = "status";
