// What choosing a plan means for a store that already has one. Shared by
// server and client code, so it must stay free of `server-only`

import type { StoreSubscription } from "@/types/billing";
import type { BillingCycle, Plan } from "@/types/plans";

// The parts of the store's subscription the plan pickers need
export type CurrentPlan = Pick<StoreSubscription, "plan" | "cycle" | "status">;

// current: nothing to do; subscribe: pay now for the plan being trialed,
// in either cycle, without waiting for the trial to end; renew: pay again
// for the unpaid current plan; upgrade: paid now (less the unused part of a
// paid period); downgrade: scheduled for the period end, nothing paid
export type PlanChange = "current" | "subscribe" | "renew" | "upgrade" | "downgrade";

// Not paid for: choosing any plan pays for it now
const UNPAID = ["past_due", "grace", "paused", "cancelled"];

export const isUnpaid = (current: CurrentPlan | null) =>
  Boolean(current && UNPAID.includes(current.status));

// Ranks plans by monthly price; on the same plan, yearly ranks above monthly
// (the API charges the switch to yearly, prorated). During the trial the
// cycle is null: the trialed plan can be paid for now, in either cycle
export function planChange(
  plans: Plan[],
  current: CurrentPlan | null,
  plan: string,
  cycle: BillingCycle,
): PlanChange {
  if (!current) return "upgrade";

  if (plan === current.plan) {
    if (isUnpaid(current)) return "renew";
    if (current.status === "trialing") return "subscribe";
    if (!current.cycle || cycle === current.cycle) return "current";
    return cycle === "yearly" ? "upgrade" : "downgrade";
  }

  const price = (key: string) =>
    plans.find((p) => p.key === key)?.prices.monthly.amount ?? 0;
  return price(plan) > price(current.plan) ? "upgrade" : "downgrade";
}

// Whether confirming the change opens the payment page
export const changePays = (change: PlanChange, current: CurrentPlan | null) =>
  change === "upgrade" ||
  change === "subscribe" ||
  change === "renew" ||
  (change === "downgrade" && isUnpaid(current));

// The order summary before paying. Unprefixed, like every Link href
export const checkoutHref = (plan: string, cycle: BillingCycle) =>
  `/checkout?${new URLSearchParams({ item: "plan", plan, cycle })}`;

// Where the gateway sends the user back after paying. Unprefixed
export const checkoutResultHref = (plan: string, cycle: BillingCycle) =>
  `/checkout/result?${new URLSearchParams({ item: "plan", plan, cycle })}`;

export const BILLING_HREF = "/dashboard/billing";
