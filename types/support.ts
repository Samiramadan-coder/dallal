// Support tickets (POST /v1/support/tickets, GET /v1/my/support/tickets…).
// Labels come back translated for the request's Accept-Language

import type { PageMeta } from "./listing";

export const SUPPORT_CATEGORIES = [
  "account",
  "verification",
  "payments",
  "listing",
  "report_follow_up",
  "other",
] as const;
export type SupportCategory = (typeof SUPPORT_CATEGORIES)[number];

// open = waiting for support, answered = support replied
export const SUPPORT_STATUSES = ["open", "answered", "closed"] as const;
export type SupportStatus = (typeof SUPPORT_STATUSES)[number];

export type SupportMessage = {
  id: number;
  from: "user" | "support" | (string & {});
  // Support's messages only ("Dallal Hoolee support")
  author: string | null;
  body: string;
  created_at: string;
};

export type SupportTicket = {
  id: number;
  // "DH-000001"
  reference: string;
  category: SupportCategory | (string & {});
  category_label: string;
  subject: string;
  status: SupportStatus | (string & {});
  status_label: string;
  // Set by the store's plan: vip (Diamond VIP), high (Gold), normal
  priority: string;
  priority_label: string;
  store_id: number | null;
  related_id: number | null;
  // When support should reply by; null once answered or closed
  reply_due_at: string | null;
  last_message_at: string;
  closed_at: string | null;
  created_at: string;
  // The single-ticket endpoints only
  messages?: SupportMessage[];
};

export type SupportTicketList = {
  data: SupportTicket[];
  meta: PageMeta;
};
