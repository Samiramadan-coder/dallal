import type { ReportTargetType } from "@/types/report";

// The API's reason keys (POST /v1/reports); "other" needs a text
export const REPORT_REASONS = {
  // A piece for sale: every reason fits
  listing: ["fake_stolen", "wrong_karat_weight", "prohibited_item", "scam_price", "already_sold", "other"],
  // A person or a chat message: the reasons about a piece (karat or weight,
  // already sold) don't apply. Assumed: Apidog gives one list for all targets
  user: ["scam_price", "fake_stolen", "prohibited_item", "other"],
  message: ["scam_price", "fake_stolen", "prohibited_item", "other"],
} as const satisfies Record<ReportTargetType, readonly string[]>;

// Refusals with their own wording
export const REPORT_KNOWN_ERRORS = ["already_reported", "own_target"] as const;
