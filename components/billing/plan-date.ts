import type { StoreSubscription } from "@/types/billing";

// The date that matters now for a plan, with its text's key under
// "Dashboard.billing". null when there is none
export function planDate(sub: StoreSubscription) {
  if (sub.status === "trialing" && sub.trial_ends_at) {
    return { key: "trialEnds", iso: sub.trial_ends_at } as const;
  }
  if (sub.status === "grace" && sub.grace_ends_at) {
    return { key: "graceEnds", iso: sub.grace_ends_at } as const;
  }
  // A paused plan doesn't renew: its period is over
  if (sub.status === "paused" || !sub.current_period_end) return null;
  return { key: sub.cancel_at_period_end ? "endsOn" : "renewsOn", iso: sub.current_period_end } as const;
}
