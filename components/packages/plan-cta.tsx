"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useUser } from "@/providers/user-data";
import GatedLink from "@/components/auth/gated-link";
import { OPEN_STORE_HREF } from "@/lib/store-application";
import { BILLING_HREF, checkoutHref, planChange, type CurrentPlan } from "@/lib/plan-change";
import type { BillingCycle, Plan } from "@/types/plans";
import { usePlanCopy } from "./use-plan-copy";

type Props = {
  plan: Plan;
  plans: Plan[];
  cycle: BillingCycle;
  // The signed-in owner's store subscription; null for everyone else, or
  // when it failed to load
  current: CurrentPlan | null;
  className: string;
};

// A plan's button, by who is looking: guests sign up (the gate's modal) and
// individuals open a store, both on their way to /store/open; a store owner
// sees their current plan, or upgrades / downgrades through the checkout
export default function PlanCta({ plan, plans, cycle, current, className }: Props) {
  const t = useTranslations("Packages.planCta");
  const { user } = useUser();
  const copy = usePlanCopy();

  if (!user?.ownedStore) {
    return (
      <GatedLink href={OPEN_STORE_HREF} className={className}>
        {copy.cta(plan)}
      </GatedLink>
    );
  }

  if (!current) {
    return (
      <Link href={BILLING_HREF} className={className}>
        {t("manage")}
      </Link>
    );
  }

  const change = planChange(plans, current, plan.key, cycle);
  return (
    <Link
      href={change === "current" ? BILLING_HREF : checkoutHref(plan.key, cycle)}
      aria-current={change === "current" ? "true" : undefined}
      // Callers dim it with data-current:
      data-current={change === "current" || undefined}
      className={className}
    >
      {t(change)}
    </Link>
  );
}
