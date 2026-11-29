// GET /v1/kyc/status
export type KycStatus = {
  // Account level, e.g. "phone_verified"
  level: string;
  level_label: string;
  // null = never started. "pending" = a session was started and is
  // waiting for the ID. TODO: the other values once the webhook is testable
  status: string | null;
  status_label: string | null;
  // Why it was rejected
  reason: string | null;
  country: string | null;
  id_type: string | null;
  purpose: string | null;
  attempts_left: number;
  // ISO dates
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
  enabled: boolean;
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
  // The provider's hosted flow: the QR and "Use this computer's camera"
  url: string;
  // ISO date
  expires_at: string;
  attempts_left: number;
};
