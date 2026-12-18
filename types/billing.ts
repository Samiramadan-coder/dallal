import type { BillingCycle, Money, PlanLimits } from "./plans";

export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "past_due"
  | "grace"
  | "paused"
  | "cancelled";

// GET /v1/my/stores/{id}/subscription
export interface StoreSubscription {
  plan: string;
  plan_name: string;
  // null during the trial
  cycle: BillingCycle | null;
  status: SubscriptionStatus | (string & {});
  // Localized by the API
  status_label: string;
  trial_ends_at: string | null;
  current_period_end: string | null;
  grace_ends_at: string | null;
  cancel_at_period_end: boolean;
  // A downgrade waiting for the period end
  next_plan: string | null;
  next_cycle: BillingCycle | null;
  credits: { featured: number; boost: number };
  limits: PlanLimits;
  refundable_until: string | null;
}

// POST /v1/my/stores/{id}/subscription: 201 with a checkout to pay, or 200
// for a downgrade, which happens at the period end without paying
export interface SubscribeResponse {
  checkout_url?: string | null;
  payment?: { subtotal?: Money; vat?: Money; total?: Money } | null;
}

// A saved card at the gateway, for renewals
export interface PaymentMethod {
  id: number;
  brand: string;
  last4: string;
  // "MM/YY"
  expiry: string;
  is_default: boolean;
}

// GET /v1/my/billing: every store's subscription and the saved cards
export interface MyBilling {
  stores: (StoreSubscription & { store_id: number; name: string })[];
  payment_methods: PaymentMethod[];
}

// GET /v1/my/invoices (paginated)
export interface Invoice {
  id: number;
  number: string;
  issued_at: string;
  lines: { description: string; quantity: number; amount: Money }[];
  subtotal: Money;
  vat_rate: number;
  vat: Money;
  total: Money;
  pdf_url: string;
}

export interface InvoicesPage {
  data: Invoice[];
  meta: { current_page: number; last_page: number; total: number };
}
