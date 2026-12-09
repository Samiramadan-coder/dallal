"use client";

import { cn } from "@/lib/utils";
import { currencyLabel } from "@/lib/currency";
import { useLocale, useTranslations } from "next-intl";
import { headingFont } from "@/constants/marketplace";
import type { CurrentPlan } from "@/lib/plan-change";
import type { BillingCycle, Plan } from "@/types/plans";
import PlanCta from "./plan-cta";
import PlanFeatures from "./plan-features";
import { usePlanCopy } from "./use-plan-copy";

type Props = {
  plan: Plan;
  plans: Plan[];
  cycle: BillingCycle;
  featured: boolean;
  current: CurrentPlan | null;
};

export default function PlanCard({ plan, plans, cycle, featured: dark, current }: Props) {
  const locale = useLocale();
  const t = useTranslations("Packages");
  const font = headingFont(locale);
  const { monthly, yearly } = plan.prices;
  const perMonth = cycle === "monthly" ? monthly.amount : yearly.amount / 12;
  const muted = dark ? "text-[rgba(245,240,232,0.6)]" : "text-muted-foreground";
  const copy = usePlanCopy();
  const badge = copy.badge(plan);
  const who = copy.who(plan);

  return (
    <div
      className={cn(
        "relative flex flex-col rounded-2xl",
        dark
          ? "border-2 border-primary bg-card shadow-[0_0_48px_color-mix(in_srgb,var(--primary)_25%,transparent)]"
          : "border border-[rgba(27,107,74,0.15)] bg-white shadow-[0_4px_16px_rgba(0,0,0,0.04)]",
      )}
    >
      {badge && (
        <span
          className={cn(
            "absolute -top-3.5 inset-s-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1 text-[11px] font-bold uppercase tracking-wider rtl:translate-x-1/2",
            dark ? "bg-primary text-background" : "bg-card text-[#E8D5A0]",
          )}
        >
          {badge}
        </span>
      )}

      <div className="p-7 pb-5">
        <h3
          className={cn(
            font,
            "text-2xl font-bold",
            dark ? "text-card-foreground" : "text-foreground",
          )}
        >
          {copy.name(plan)}
        </h3>
        {who && <p className={cn("mt-1 text-sm", muted)}>{who}</p>}

        <div className="mt-6 flex items-baseline gap-1.5">
          <span className={cn("text-sm", muted)}>
            {currencyLabel(monthly.currency, locale)}
          </span>
          <span
            className={cn(
              font,
              "text-5xl font-bold leading-none",
              dark ? "text-[#E8D5A0]" : "text-foreground",
            )}
          >
            {perMonth.toLocaleString("en-US", { maximumFractionDigits: 0 })}
          </span>
          <span className={cn("text-sm", muted)}>{t("billing.perMonth")}</span>
        </div>
        <p className={cn("mt-2 min-h-5 text-xs", muted)}>
          {cycle === "monthly"
            ? t("billing.billedMonthly")
            : t("billing.billedYearly", { value: yearly.formatted })}
        </p>
        <p className={cn("mt-0.5 text-xs", muted)}>
          {plan.prices_include_vat
            ? t("billing.includesVat")
            : t("billing.excludesVat", { rate: plan.vat_rate })}
        </p>

        <PlanCta
          plan={plan}
          plans={plans}
          cycle={cycle}
          current={current}
          className={cn(
            "mt-6 block w-full rounded-xl py-3 text-center text-sm font-bold transition-colors data-current:opacity-60",
            dark
              ? "bg-primary text-background hover:bg-[#E8D5A0]"
              : "bg-[#1B6B4A] text-white hover:bg-card",
          )}
        />
      </div>

      <PlanFeatures plan={plan} dark={dark} />
    </div>
  );
}
