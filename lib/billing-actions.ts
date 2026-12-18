"use server";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { requireStore } from "@/lib/store-session";
import { OWNER_ONLY } from "@/types/my-store";
import { getLocale } from "next-intl/server";
import { getCountryCode } from "@/lib/api/selected-country";
import { localizePath } from "@/lib/auth-routes";
import { checkoutResultHref } from "@/lib/plan-change";
import type { SubscribeResponse } from "@/types/billing";
import type { BillingCycle } from "@/types/plans";

const PLANS = ["gold", "diamond_vip"];
const CYCLES = ["monthly", "yearly"];

type Message = { message: string | null };

// The absolute /checkout/result URL in the user's language and country, for
// the gateway to send them back to. Null without NEXT_PUBLIC_SITE_URL
async function paymentReturnUrl(plan: string, cycle: BillingCycle) {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!site) return null;
  const [locale, country] = await Promise.all([getLocale(), getCountryCode()]);
  return new URL(localizePath(checkoutResultHref(plan, cycle), locale, country), site).toString();
}

// Subscribes the signed-in owner's store, or changes its plan. checkoutUrl is
// the gateway's payment page; null for a downgrade, which needs no payment
// and happens at the period end (the API's message says so)
export async function subscribe(
  plan: string,
  cycle: string,
): Promise<ActionResult<{ checkoutUrl: string | null } & Message>> {
  return runAction(async () => {
    // Action arguments come from the client
    if (!PLANS.includes(plan) || !CYCLES.includes(cycle)) {
      throw new Error("Invalid plan");
    }

    const { store } = await requireStore(OWNER_ONLY);
    const returnUrl = await paymentReturnUrl(plan, cycle as BillingCycle);
    const res = await api.post<{ data: SubscribeResponse | null } & Message>(
      `/v1/my/stores/${store.id}/subscription`,
      { plan, cycle, ...(returnUrl && { return_url: returnUrl }) },
    );

    return { checkoutUrl: res.data?.checkout_url ?? null, message: res.message };
  });
}

// No renewal: the plan runs to the period end, then 7 days' grace, then the
// store pauses (nothing is deleted)
export async function cancelSubscription(): Promise<ActionResult<Message>> {
  return runAction(async () => {
    const { store } = await requireStore(OWNER_ONLY);
    const res = await api.post<Message>(`/v1/my/stores/${store.id}/subscription/cancel`, {});
    return { message: res?.message ?? null };
  });
}

// Only within 7 days of the first payment (422 refund_window_closed after);
// finance answers
export async function requestRefund(): Promise<ActionResult<Message>> {
  return runAction(async () => {
    const { store } = await requireStore(OWNER_ONLY);
    const res = await api.post<Message>(
      `/v1/my/stores/${store.id}/subscription/refund-request`,
      {},
    );
    return { message: res?.message ?? null };
  });
}

// Renewals then need a new payment
export async function removePaymentMethod(id: number): Promise<ActionResult<Message>> {
  return runAction(async () => {
    if (!Number.isInteger(id) || id <= 0) throw new Error("Invalid card");
    await requireStore(OWNER_ONLY);
    const res = await api.delete<Message>(`/v1/my/payment-methods/${id}`);
    return { message: res?.message ?? null };
  });
}
