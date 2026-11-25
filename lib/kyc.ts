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
