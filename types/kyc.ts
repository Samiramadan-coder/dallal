// The verification's status (GET /v1/kyc/status → status). null = never
// started
export type KycStatusValue =
  // A session was started and waits for the ID
  | "pending"
  // An admin reviews it (also after a requested document is uploaded)
  | "manual_review"
  // Our team asked for something: see KycStatus.request
  | "needs_info"
  | "video_call_requested"
  | "approved"
  // With a reason (e.g. id_expired, under_18)
  | "rejected"
  | "revoked"
  // The ID expired after approval
  | "expired";

// What our team asked for, while status is needs_info or
// video_call_requested
export type KycRequest = {
  type: "document" | "video_call";
  type_label: string;
  // For a document, e.g. "proof_of_address"
  document_type: string | null;
  document_label: string | null;
  note: string | null;
  // For a video call: ISO dates
  proposed_times: string[] | null;
};

// GET /v1/kyc/status (also what POST /v1/kyc/documents and the demo answer)
export type KycStatus = {
  // Account level, e.g. "phone_verified", "individual_verified"
  level: string;
  level_label: string;
  // Kept a string: a value added on the API must not break the page
  status: KycStatusValue | (string & {}) | null;
  status_label: string | null;
  // Why it was rejected
  reason: string | null;
  request: KycRequest | null;
  country: string | null;
  id_type: string | null;
  purpose: string | null;
  attempts_left: number;
  // ISO dates. expires_at = the ID's expiry once approved
  retry_at: string | null;
  expires_at: string | null;
  verified_at: string | null;
};

// GET /v1/kyc/id-types?country=AE
export type IdType = {
  // e.g. "emirates_id"
  key: string;
  // Localized, e.g. "Emirates ID"
  name: string;
  // Can be chosen now
  enabled: boolean;
  // false = phase 2 (UAE PASS, Nafath): shown disabled
  available: boolean;
};

// POST /v1/kyc/sessions. Each one uses up an attempt
export type KycSession = {
  verification_id: number;
  provider: string;
  session_id: string;
  sdk_token: string;
  // For the mobile app
  deep_link: string;
  // The provider's hosted flow: the QR and "Use this computer's camera".
  // With the demo on (fake provider), a page with Approve / Review / Decline
  url: string;
  // ISO date
  expires_at: string;
  attempts_left: number;
};

// POST /v1/kyc/demo/{session_id}: the fake provider's answer
export type KycDemoOutcome = "approved" | "review" | "declined";
