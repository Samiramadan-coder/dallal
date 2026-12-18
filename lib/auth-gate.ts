// What a guest tried to do before being asked to sign in. Kept in
// sessionStorage so it survives the sign-up / OTP steps and a reload, and
// runs once the user is signed in and back on the same page.
// By default a gated action also needs a verified ID; pass "signIn" to
// only ask for an account (see useAuthGate)

import type { IdentityReason } from "@/lib/kyc";
import type { ReportTargetType } from "@/types/report";

export type GatedAction =
  | { type: "save-listing"; listingId: string }
  | { type: "follow-store"; storeSlug: string }
  | { type: "chat-store"; storeSlug: string }
  | { type: "chat-listing"; listingId: string }
  | { type: "make-offer"; listingId: string }
  | { type: "report-listing"; listingId: string }
  | { type: "report-user"; userId: string }
  | { type: "report-message"; messageId: string }
  | { type: "save-search" }
  // Sending the support page's contact form
  | { type: "contact-support" }
  // Opening a page that needs an account (Sell, Post listing)
  | { type: "navigate"; href: string };

// The gated action of reporting a listing, a person or a chat message
export function reportAction(targetType: ReportTargetType, targetId: number): GatedAction {
  const id = String(targetId);
  if (targetType === "user") return { type: "report-user", userId: id };
  if (targetType === "message") return { type: "report-message", messageId: id };
  return { type: "report-listing", listingId: id };
}

// What a gated action asks for: an account and a verified ID (the
// default), or just an account
export type GateLevel = "id" | "signIn";

// Which "Verify your identity first" text the action shows
export function identityReason(action: GatedAction): IdentityReason {
  if (action.type === "save-listing") return "save";
  if (action.type !== "navigate") return "default";
  if (action.href.startsWith("/sell")) return "sell";
  if (action.href.startsWith("/market/new")) return "post";
  if (action.href.startsWith("/store/open")) return "store";
  return "default";
}

type PendingAction = {
  action: GatedAction;
  // Older entries have none: treated as "id"
  requires?: GateLevel;
  // Pathname the action was started on
  pathname: string;
  savedAt: number;
};

const STORAGE_KEY = "dallal:pending-action";
// An abandoned sign-up shouldn't fire an action much later
const MAX_AGE_MS = 30 * 60 * 1000;

function read(): PendingAction | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as PendingAction;
    if (
      typeof value?.pathname !== "string" ||
      typeof value?.savedAt !== "number" ||
      typeof value?.action?.type !== "string"
    ) {
      return null;
    }
    return value;
  } catch {
    return null;
  }
}

export function savePendingAction(
  action: GatedAction,
  requires: GateLevel = "id",
): void {
  const value: PendingAction = {
    action,
    requires,
    pathname: window.location.pathname,
    savedAt: Date.now(),
  };
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage blocked: the action just won't resume after sign-in
  }
}

export function clearPendingAction(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear
  }
}

// Returns (and removes) the pending action when it's fresh, was started on
// this page and `matches` it; otherwise leaves it for another component
export function takePendingAction(
  matches: (action: GatedAction) => boolean,
): { action: GatedAction; requires: GateLevel } | null {
  const pending = read();
  if (!pending) return null;

  if (Date.now() - pending.savedAt > MAX_AGE_MS) {
    clearPendingAction();
    return null;
  }
  if (pending.pathname !== window.location.pathname) return null;
  if (!matches(pending.action)) return null;

  clearPendingAction();
  return { action: pending.action, requires: pending.requires ?? "id" };
}
