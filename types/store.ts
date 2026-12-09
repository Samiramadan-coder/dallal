// Open a store (merchant verification): /v1/stores/applications

// What the licence covers; at least one is required
export const LICENCE_ACTIVITIES = ["gold", "jewellery", "watches"] as const;
export type LicenceActivity = (typeof LICENCE_ACTIVITIES)[number];

export type StoreApplicationStatus =
  // Waiting for our team
  | "submitted"
  | "under_review"
  // Our team asked for something: see StoreApplication.request
  | "needs_info"
  // The store was created (store_id)
  | "approved"
  // With a reason; a new application can be sent
  | "rejected";

// What our team asked for, while status is needs_info
export type StoreApplicationRequest = {
  type: "document" | "video_call";
  type_label: string;
  // For a document, e.g. "licence"
  document_type: string | null;
  document_label: string | null;
  note: string | null;
  // For a video call: ISO dates
  proposed_times: string[] | null;
  requested_at: string | null;
};

// Files are shown by name only: they are never public
export type StoreApplicationDocument = {
  index: number;
  type: string;
  type_label: string;
  name: string;
  mime: string;
  uploaded_at: string;
};

// One step of the application's timeline (history[], oldest first)
export type StoreApplicationEventType =
  | "submitted"
  | "review_started"
  // note: what was asked
  | "document_requested"
  | "video_call_requested"
  | "document_uploaded"
  // note: the reason
  | "approved"
  | "rejected";

export type StoreApplicationEvent = {
  // Kept a string: a value added on the API must not break the page
  event: StoreApplicationEventType | (string & {});
  // Localized, e.g. "Review started"
  label: string;
  at: string;
  note: string | null;
};

// GET /v1/stores/applications (newest first), GET …/{id}, and what
// POST /v1/stores/applications and POST …/{id}/documents answer
export type StoreApplication = {
  id: number;
  // Localized for the request's language
  name: string;
  names: { ar: string; en: string };
  // e.g. "AE"
  country: string;
  city: { id: number; name: string } | null;
  // Kept a string: a value added on the API must not break the page
  status: StoreApplicationStatus | (string & {});
  status_label: string;
  request: StoreApplicationRequest | null;
  // Why it was rejected
  reason: string | null;
  licence_authority: string;
  licence_expires_at: string;
  licence_activities: string[];
  licence_number: string;
  vat_registered: boolean;
  vat_number: string | null;
  is_owner: boolean;
  lat: number;
  lng: number;
  address: string;
  categories: string[];
  documents_hidden: boolean;
  documents: StoreApplicationDocument[];
  // Set once approved
  store_id: number | null;
  decided_at: string | null;
  created_at: string;
  // Oldest first, no admin names
  history?: StoreApplicationEvent[];
};

// Still in our team's hands: a second one for the same country answers
// 409 application_open
export const OPEN_APPLICATION_STATUSES: readonly string[] = [
  "submitted",
  "under_review",
  "needs_info",
];
