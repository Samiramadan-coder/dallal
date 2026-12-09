import { getFormatter, getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";
import type { StoreSubscription } from "@/types/billing";
import type { Plan } from "@/types/plans";
import { planName } from "@/components/packages/plan-name";
import PlanActions from "./plan-actions";

const TONES: Record<string, string> = {
  trialing: "bg-primary/15 text-[#9A7B22]",
  active: "bg-[rgba(27,107,74,0.1)] text-[#1B6B4A]",
  past_due: "bg-red-50 text-red-700",
  grace: "bg-amber-50 text-amber-700",
  paused: "bg-muted text-muted-foreground",
  cancelled: "bg-muted text-muted-foreground",
};

// The store's current plan, its status and the date that matters now
export default async function CurrentPlan({ sub, plans }: { sub: StoreSubscription; plans: Plan[] }) {
  const [t, tPlans, format] = await Promise.all([
    getTranslations("Dashboard.billing"),
    getTranslations("Packages"),
    getFormatter(),
  ]);
  // Named as on the packages page; next_plan is only a key
  const name = (key: string, fallback?: string) =>
    planName(tPlans, key, fallback ?? plans.find((p) => p.key === key)?.name ?? key);
  const date = (iso: string) => format.dateTime(new Date(iso), { dateStyle: "medium" });

  const when =
    sub.status === "trialing" && sub.trial_ends_at
      ? t("trialEnds", { date: date(sub.trial_ends_at) })
      : sub.status === "grace" && sub.grace_ends_at
        ? t("graceEnds", { date: date(sub.grace_ends_at) })
        : sub.current_period_end
          ? t(sub.cancel_at_period_end ? "endsOn" : "renewsOn", {
              date: date(sub.current_period_end),
            })
          : null;

  return (
    <section className="rounded-2xl border border-[#e2d9c6] bg-white p-6">
      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
        {t("current")}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-bold text-foreground">{name(sub.plan, sub.plan_name)}</h2>
        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-bold",
            TONES[sub.status] ?? TONES.paused,
          )}
        >
          {sub.status_label}
        </span>
        {sub.cycle && (
          <span className="text-sm text-muted-foreground">
            {t(`cycle.${sub.cycle}`)}
          </span>
        )}
      </div>
      {when && <p className="mt-2 text-sm text-muted-foreground">{when}</p>}
      {(sub.status === "past_due" || sub.status === "grace") && (
        <p role="alert" className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {t("unpaid")}
        </p>
      )}
      {sub.next_plan && (
        <p className="mt-1 text-sm text-muted-foreground">
          {t("nextPlan", { plan: name(sub.next_plan) })}
        </p>
      )}
      <p className="mt-4 text-sm text-[#4A4840]">
        {t("credits", { featured: sub.credits.featured, boost: sub.credits.boost })}
      </p>
      <PlanActions sub={sub} />
    </section>
  );
}
