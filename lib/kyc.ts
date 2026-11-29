import type { User } from "@/types/global";

// The ID verification (KYC) page. Signed-in only (PROTECTED_ROUTES)
export const VERIFY_IDENTITY_HREF = "/verify";

// What the user was trying to do; picks the verify-identity dialog's text
// (IdentityGate.descriptions in messages)
export type IdentityReason = "default" | "sell" | "post" | "save";

export type KycState = "verified" | "pending" | "rejected" | "notVerified";

// The API's kyc_status (null = never submitted) → what the profile shows.
// Shared, so the badge under the name and the identity row always agree
export function kycState(status: string | null): KycState {
  switch (status?.toLowerCase()) {
    case "approved":
    case "verified":
      return "verified";
    case "pending":
    case "submitted":
    case "in_review":
    case "under_review":
      return "pending";
    case "rejected":
    case "declined":
      return "rejected";
    default:
      return "notVerified";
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
