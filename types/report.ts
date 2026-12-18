// Reports the user sent (POST /v1/reports, GET /v1/my/reports). Labels and the
// outcome sentence come back translated for the request's Accept-Language

import type { PageMeta } from "./listing";

export const REPORT_STATUSES = ["open", "in_review", "confirmed", "dismissed"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export type ReportTargetType = "listing" | "user" | "message";

export type ReportTarget = {
  type: ReportTargetType | (string & {});
  type_label: string;
  id: number;
  // Messages only
  chat_thread_id?: number;
  title?: string;
  // Listings only: taken down, so there is no page to link to
  removed?: boolean;
};

export type Report = {
  id: number;
  target: ReportTarget;
  reason: string;
  reason_label: string;
  text: string | null;
  photos_count: number;
  status: ReportStatus | (string & {});
  status_label: string;
  outcome: string | null;
  created_at: string;
  resolved_at: string | null;
};

export type ReportList = {
  data: Report[];
  meta: PageMeta;
};
