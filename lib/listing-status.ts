// What a seller can do with a listing in each status. Usable on the server
// and in the browser. The API has the final word (it answers an error when
// an action doesn't apply); this only decides which buttons to show

import type { ListingStatus, ReviewReason } from "@/types/listing";

// A review or reject reason as plain text parts: its code (to translate)
// and the API's own label, whichever it sent. Never an object, so it can go
// into a translated message
export function reasonParts(reason: ReviewReason | null | undefined): {
  code: string | null;
  label: string | null;
} {
  if (reason === null || reason === undefined) return { code: null, label: null };
  if (typeof reason === "string") return { code: reason, label: null };
  if (typeof reason !== "object") return { code: String(reason), label: null };

  const text = (value: unknown) => (typeof value === "string" && value.trim() ? value : null);
  return {
    code: text(reason.code) ?? text(reason.key),
    label: text(reason.label) ?? text(reason.message),
  };
}

export type ListingAction =
  | "edit"
  | "publish"
  | "pause"
  | "resume"
  | "renew"
  | "markSold"
  | "boost"
  | "delete";

const ACTIONS: Record<ListingStatus, readonly ListingAction[]> = {
  draft: ["edit", "publish", "delete"],
  under_review: ["edit", "delete"],
  // Fix what our team pointed out and send it again (the form publishes)
  rejected: ["edit", "delete"],
  // Boost: more reach for a live listing
  active: ["edit", "markSold", "boost", "pause", "delete"],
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
