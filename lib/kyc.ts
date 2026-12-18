import type { User } from "@/types/global";

// The ID verification (KYC) page. Signed-in only (PROTECTED_ROUTES)
export const VERIFY_IDENTITY_HREF = "/verify";

// What the user was trying to do; picks the verify-identity dialog's text
// (IdentityGate.descriptions in messages)
export type IdentityReason = "default" | "sell" | "post" | "save" | "store";

export type KycState = "verified" | "pending" | "rejected" | "notVerified";

// The API's kyc_status (null = never submitted) → what the profile shows.
// Shared, so the badge under the name and the identity row always agree
export function kycState(status: string | null): KycState {
  switch (status?.toLowerCase()) {
    case "approved":
    case "verified":
      return "verified";
    // In our team's hands (or waiting for what they asked for)
    case "manual_review":
    case "needs_info":
    case "video_call_requested":
    case "submitted":
    case "in_review":
    case "under_review":
      return "pending";
    case "rejected":
    case "declined":
      return "rejected";
    // "pending" = a session was started but no ID sent yet; "expired" /
    // "revoked" = verify again. Nothing to wait for in any of them
    default:
      return "notVerified";
  }
}

// What the verify page offers for a /v1/kyc/status:
// start  = the start button (never started, waiting for the ID, rejected,
//          expired, revoked)
// review = an admin reviews it: nothing to do but wait (a new session
//          answers 409 under_review)
// document / videoCall = our team asked for something (a new session
//          answers 409 info_requested)
export type VerifyPhase = "start" | "review" | "document" | "videoCall";

export function verifyPhase(status: {
  status: string | null;
  request: { type: string } | null;
}): VerifyPhase {
  switch (status.status) {
    case "manual_review":
      return "review";
    case "needs_info":
    case "video_call_requested":
      return status.request?.type === "video_call" ||
        status.status === "video_call_requested"
        ? "videoCall"
        : "document";
    default:
      return "start";
  }
}

// Account checks, read from getCurrentUser() (server) or the UserProvider
// (client), both fed by /v1/me — no extra request. /v1/kyc/status is only
// for the ID verification page (reason, attempts_left, retry_at...)
type VerifiableUser = Pick<User, "phone_verified_at" | "phones" | "kyc_status">;

export function isPhoneVerified(user: VerifiableUser | null): boolean {
  if (!user) return false;
  return (
    Boolean(user.phone_verified_at) || user.phones.some((p) => p.is_verified)
  );
}

export function isIdVerified(user: VerifiableUser | null): boolean {
  return user ? kycState(user.kyc_status) === "verified" : false;
}
