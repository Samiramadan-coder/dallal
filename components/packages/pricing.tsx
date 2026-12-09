"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import type { BillingCycle, Plan } from "@/types/plans";
import { yearlySaving } from "@/constants/packages";
import type { CurrentPlan } from "@/lib/plan-change";
import PlanCard from "./plan-card";

// current: the signed-in owner's store subscription, for the plan buttons
type Props = { plans: Plan[]; current: CurrentPlan | null };

export default function Pricing({ plans, current }: Props) {
  const t = useTranslations("Packages");
  // An owner starts on the cycle they pay
  const [cycle, setCycle] = useState<BillingCycle>(current?.cycle ?? "monthly");
  const saving = Math.max(0, ...plans.map(yearlySaving));

  return (
    <div className="bg-card-foreground pb-16 pt-12">
      <div className="mx-auto max-w-7xl px-6">
        {plans.length === 0 ? (
          <p className="mx-auto max-w-md rounded-2xl bg-white p-8 text-center text-sm text-muted-foreground ring-1 ring-[rgba(27,107,74,0.12)]">
            {t("unavailable")}
          </p>
        ) : (
          <>
            <div className="mb-10 flex items-center justify-center">
              <div
                role="radiogroup"
                aria-label={t("billing.label")}
                className="inline-flex items-center rounded-full bg-white p-1 shadow-sm ring-1 ring-[rgba(27,107,74,0.12)]"
              >
                {(["monthly", "yearly"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={cycle === c}
                    onClick={() => setCycle(c)}
                    className={cn(
                      "flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                      cycle === c
                        ? "bg-card text-card-foreground"
                        : "text-[#6B6858] hover:text-foreground",
                    )}
                  >
                    {t(`billing.${c}`)}
                    {c === "yearly" && saving > 0 && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-background">
                        {t("billing.save", { value: saving })}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
              {plans.map((plan) => (
                <PlanCard
                  key={plan.key}
                  plan={plan}
                  plans={plans}
                  cycle={cycle}
                  current={current}
                  featured={plan.key === "gold"}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
