import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { formatMoney } from "@/lib/currency";
import { planName } from "@/components/packages/plan-name";
import type { PlanChange } from "@/lib/plan-change";
import type { StoreSubscription } from "@/types/billing";
import type { BillingCycle, Plan } from "@/types/plans";

type Props = {
  plan: Plan;
  cycle: BillingCycle;
  change: PlanChange;
  pays: boolean;
  sub: StoreSubscription | null;
};

const round = (n: number) => Math.round(n * 100) / 100;

// What the price is made of: the plan price is with or without VAT
// (prices_include_vat), and VAT is vat_rate percent of the net price
function breakdown(plan: Plan, cycle: BillingCycle) {
  const { amount } = plan.prices[cycle];
  const rate = plan.vat_rate / 100;
  const net = plan.prices_include_vat ? amount / (1 + rate) : amount;
  const total = plan.prices_include_vat ? amount : amount * (1 + rate);
  return { net: round(net), vat: round(total - net), total: round(total) };
}

// The order before paying: the plan, its cycle and the price with its VAT
// line. An upgrade during a paid period is charged less the unused part of
// the current one; only the gateway's page knows that amount for now.
// TODO: show the exact amount once the API has a price quote
export default async function OrderSummary({ plan, cycle, change, pays, sub }: Props) {
  const [t, tPlans, tBilling, format, locale] = await Promise.all([
    getTranslations("Checkout"),
    getTranslations("Packages"),
    getTranslations("Dashboard.billing"),
    getFormatter(),
    getLocale(),
  ]);
  const prorated = change === "upgrade" && sub?.status === "active" && Boolean(sub.cycle);
  const periodEnd = sub?.current_period_end ?? sub?.trial_ends_at;

  const rows: [string, string][] = [
    [t("plan"), planName(tPlans, plan.key, plan.name)],
    [t("cycle"), tBilling(`cycle.${cycle}`)],
  ];
  if (!pays && periodEnd) {
    rows.push([t("startsOn"), format.dateTime(new Date(periodEnd), { dateStyle: "medium" })]);
  }

  const price = breakdown(plan, cycle);
  // Cents on one line (VAT of 499 is 49.9) show on all of them: 49.90, 548.90
  const cents = [price.net, price.vat, price.total].some((n) => !Number.isInteger(n)) ? 2 : 0;
  const money = (n: number) => formatMoney(n, plan.prices[cycle].currency, locale, 2, cents);

  return (
    <section className="rounded-2xl border border-[#e2d9c6] bg-white p-6">
      <h2 className="text-lg font-bold text-foreground">{t("summary")}</h2>
      <dl className="mt-4 divide-y divide-[#efe8da] text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-semibold text-foreground">{value}</dd>
          </div>
        ))}
      </dl>

      {pays ? (
        <dl className="mt-2 border-t border-[#e2d9c6] pt-3 text-sm">
          <div className="flex justify-between gap-4 py-1.5">
            <dt className="text-muted-foreground">{t("subtotal")}</dt>
            <dd className="text-foreground">{money(price.net)}</dd>
          </div>
          <div className="flex justify-between gap-4 py-1.5">
            <dt className="text-muted-foreground">{t("vat", { rate: plan.vat_rate })}</dt>
            <dd className="text-foreground">{money(price.vat)}</dd>
          </div>
          <div className="mt-2 flex justify-between gap-4 border-t border-[#e2d9c6] pt-3 text-base font-bold">
            <dt className="text-foreground">{t(prorated ? "fullTotal" : "total")}</dt>
            <dd className="text-foreground">{money(price.total)}</dd>
          </div>
          {prorated && (
            <p className="mt-3 rounded-xl bg-primary/10 px-4 py-3 text-xs leading-relaxed text-[#6B5418]">
              {t("prorated")}
            </p>
          )}
        </dl>
      ) : (
        <p className="mt-3 rounded-xl bg-[rgba(27,107,74,0.08)] px-4 py-3 text-sm text-[#1B6B4A]">
          {t("noPayment")}
        </p>
      )}
    </section>
  );
}
