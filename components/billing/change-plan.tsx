"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { usePlanCopy } from "@/components/packages/use-plan-copy";
import { changePays, checkoutHref, planChange, type CurrentPlan } from "@/lib/plan-change";
import type { BillingCycle, Plan } from "@/types/plans";

type Props = { plans: Plan[]; current: CurrentPlan | null };

// Picks a plan and a cycle, then goes to the order summary (/checkout),
// which pays for it or confirms a downgrade (nothing paid)
export default function ChangePlan({ plans, current }: Props) {
  const t = useTranslations("Dashboard.billing");
  const copy = usePlanCopy();
  const [cycle, setCycle] = useState<BillingCycle>(current?.cycle ?? "monthly");
  const [plan, setPlan] = useState(current?.plan ?? plans[0]?.key ?? "");
  const change = planChange(plans, current, plan, cycle);
  const button =
    "mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-background transition-colors hover:bg-[#E8D5A0]";

  return (
    <section className="rounded-2xl border border-[#e2d9c6] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-foreground">{t("change")}</h2>
        <div role="radiogroup" aria-label={t("cycleLabel")} className="inline-flex rounded-full bg-muted p-1">
          {(["monthly", "yearly"] as const).map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={cycle === c}
              onClick={() => setCycle(c)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-semibold",
                cycle === c ? "bg-card text-card-foreground" : "text-muted-foreground",
              )}
            >
              {t(`cycle.${c}`)}
            </button>
          ))}
        </div>
      </div>

      <div role="radiogroup" aria-label={t("change")} className="mt-5 grid gap-3 sm:grid-cols-2">
        {plans.map((p) => (
          <button
            key={p.key}
            type="button"
            role="radio"
            aria-checked={plan === p.key}
            onClick={() => setPlan(p.key)}
            className={cn(
              "rounded-xl border p-4 text-start transition-colors",
              plan === p.key ? "border-primary bg-primary/5" : "border-[#e2d9c6] hover:border-primary/50",
            )}
          >
            <span className="block font-bold text-foreground">{copy.name(p)}</span>
            <span className="mt-1 block text-sm text-muted-foreground">
              {t(`price.${cycle}`, { price: p.prices[cycle].formatted })}
            </span>
            {p.key === current?.plan && (
              <span className="mt-2 inline-block text-xs font-semibold text-[#1B6B4A]">{t(current?.status === "trialing" ? "yourTrial" : "yourPlan")}</span>
            )}
          </button>
        ))}
      </div>

      {change === "current" || !plan ? (
        <button type="button" disabled className={cn(button, "opacity-50")}>
          {t("continue")}
        </button>
      ) : (
        <Link href={checkoutHref(plan, cycle)} className={button}>
          {changePays(change, current) ? t("continue") : t("changePlan")}
        </Link>
      )}
      <p className="mt-2 text-xs text-muted-foreground">{t("vatNote")}</p>
    </section>
  );
}
