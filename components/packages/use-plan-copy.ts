"use client";

import { useTranslations } from "next-intl";
import type { Plan } from "@/types/plans";
import { planName } from "./plan-name";

// Marketing copy of a plan. Packages.plans.<key> holds optional overrides:
// the API returns plan names in English only, so Arabic sets its own name
export function usePlanCopy() {
  const t = useTranslations("Packages");
  const copy = (plan: Plan, key: "who" | "badge") =>
    t.has(`plans.${plan.key}.${key}`) ? t(`plans.${plan.key}.${key}`) : null;

  return {
    name: (plan: Plan) => planName(t, plan.key, plan.name),
    who: (plan: Plan) => copy(plan, "who"),
    badge: (plan: Plan) => copy(plan, "badge"),
    cta: (plan: Plan) =>
      plan.trial_days > 0
        ? t("planCta.trial", { days: plan.trial_days })
        : t("planCta.choose"),
  };
}
