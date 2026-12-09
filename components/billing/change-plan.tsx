"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { subscribe } from "@/lib/billing-actions";
import type { BillingCycle, Plan } from "@/types/plans";

// renew: the current plan is unpaid (past_due, grace, paused, cancelled), so
// choosing it again pays for it
type Props = {
  plans: Plan[];
  current: string | null;
  currentCycle: BillingCycle | null;
  renew?: boolean;
};

// Picks a plan and a cycle, then opens the gateway's payment page. A
// downgrade has no payment: the API schedules it and we show its message
export default function ChangePlan({ plans, current, currentCycle, renew = false }: Props) {
  const t = useTranslations("Dashboard.billing");
  const router = useRouter();
  const [cycle, setCycle] = useState<BillingCycle>(currentCycle ?? "monthly");
  const [plan, setPlan] = useState(current ?? plans[0]?.key ?? "");
  const [notice, setNotice] = useState<{ error: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const unchanged = !renew && plan === current && cycle === currentCycle;

  const submit = () =>
    start(async () => {
      setNotice(null);
      const res = await subscribe(plan, cycle);
      if (!res.ok) return setNotice({ error: true, text: res.message });
      if (res.data.checkoutUrl) return window.location.assign(res.data.checkoutUrl);
      setNotice({ error: false, text: res.data.message ?? t("scheduled") });
      router.refresh();
    });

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
            <span className="block font-bold text-foreground">{p.name}</span>
            <span className="mt-1 block text-sm text-muted-foreground">
              {t(`price.${cycle}`, { price: p.prices[cycle].formatted })}
            </span>
            {p.key === current && (
              <span className="mt-2 inline-block text-xs font-semibold text-[#1B6B4A]">{t("yourPlan")}</span>
            )}
          </button>
        ))}
      </div>

      {notice && (
        <p role="status" className={cn("mt-4 text-sm", notice.error ? "text-red-700" : "text-[#1B6B4A]")}>
          {notice.text}
        </p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={pending || unchanged || !plan}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-background transition-colors hover:bg-[#E8D5A0] disabled:opacity-50"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        {t("continue")}
      </button>
      <p className="mt-2 text-xs text-muted-foreground">{t("vatNote")}</p>
    </section>
  );
}
