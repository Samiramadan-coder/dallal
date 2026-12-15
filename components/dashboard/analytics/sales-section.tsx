import { getFormatter, getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import { cardClass } from "@/components/account/profile/styles";
import { showMoney, type SalesReport, type SeriesRow } from "@/types/analytics";

import ChangeBadge from "./change-badge";
import DealsTable from "./deals-table";
import { GOLD } from "./kpi-card";
import SeriesChart from "./series-chart";
import TopListings from "./top-listings";

// GET …/sales-report: the totals, revenue per day (from the analytics
// series), the best listings and the deals
export default async function SalesSection({
  report,
  series,
}: {
  report: SalesReport | null;
  series: SeriesRow[];
}) {
  const [t, format] = await Promise.all([getTranslations("Dashboard.analytics.sales"), getFormatter()]);
  if (!report) return <AccountLoadError message={t("loadError")} />;

  const { totals } = report;
  const tiles = [
    { label: t("sales"), value: format.number(totals.sales) },
    { label: t("averageSale"), value: showMoney(totals.average_sale) },
    { label: t("dealsCompleted"), value: format.number(totals.deals_completed) },
    {
      label: t("purchases"),
      value: format.number(totals.purchases),
      hint: totals.purchases > 0 ? totals.purchases_amount?.formatted : undefined,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">{t("description")}</p>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className={`${cardClass} lg:col-span-2`}>
          <h3 className="text-xs font-semibold text-muted-foreground">{t("revenue")}</h3>
          <p className="mt-1 text-[28px] font-bold leading-tight text-foreground tabular-nums">
            {showMoney(totals.revenue)}
          </p>
          <ChangeBadge percent={totals.revenue_change_percent} />
          <SeriesChart
            label={t("dailyRevenue")}
            dates={series.map((row) => row.date)}
            values={series.map((row) => row.sales_amount ?? 0)}
            kind="bar"
            color={GOLD}
            currency={totals.revenue?.currency ?? totals.purchases_amount?.currency ?? undefined}
          />
        </section>
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-1">
          {tiles.map((tile) => (
            <div key={tile.label} className="rounded-2xl border border-[#efe8db] bg-white p-4">
              <dt className="text-xs font-semibold text-muted-foreground">{tile.label}</dt>
              <dd className="mt-1 text-xl font-bold text-foreground tabular-nums">
                {tile.value}
                {tile.hint && <span className="ms-2 text-xs font-medium text-muted-foreground">{tile.hint}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <TopListings listings={report.top_listings} />
      <DealsTable deals={report.deals} />
    </div>
  );
}
