import { getFormatter, getTranslations } from "next-intl/server";

import { planDate } from "@/components/billing/plan-date";
import { planName } from "@/components/packages/plan-name";
import { Link } from "@/i18n/navigation";
import { getMySubscription } from "@/lib/api/billing";

// The owner's plan in one line; nothing when it couldn't be loaded
export default async function PlanStrip({ storeId }: { storeId: number }) {
  const [t, tb, tp, format, sub] = await Promise.all([
    getTranslations("Dashboard.overview.plan"),
    getTranslations("Dashboard.billing"),
    getTranslations("Packages"),
    getFormatter(),
    getMySubscription(storeId),
  ]);
  if (!sub) return null;

  const when = planDate(sub);

  return (
    <section className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl bg-card px-5 py-4 text-card-foreground md:px-6">
      <div className="min-w-0 flex-1 basis-52">
        <h2 className="text-sm font-bold">
          {planName(tp, sub.plan, sub.plan_name)}
          <span className="font-normal text-primary"> · {sub.status_label}</span>
        </h2>
        {when && (
          <p className="mt-0.5 text-xs text-card-foreground/75">
            {tb(when.key, { date: format.dateTime(new Date(when.iso), { dateStyle: "medium" }) })}
          </p>
        )}
      </div>
      <Link
        href="/dashboard/billing"
        className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-bold text-[#1A1A14] hover:opacity-90"
      >
        {t("manage")}
      </Link>
    </section>
  );
}
