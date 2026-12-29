import { getFormatter, getTranslations } from "next-intl/server";

import OverviewPanel from "@/components/account/overview/panel";
import ChangeBadge from "@/components/dashboard/analytics/change-badge";
import { getStoreAnalytics } from "@/lib/api/analytics";
import { DEFAULT_RANGE, type Kpi, type MetricKey } from "@/types/analytics";

const METRICS = ["store_visits", "listing_views", "offers_received", "sales_amount"] satisfies MetricKey[];

// The last 30 days in four numbers; the analytics page has the rest.
// Owners and managers only, as the API
export default async function Performance({ storeId }: { storeId: number }) {
  const [t, ta, format, analytics] = await Promise.all([
    getTranslations("Dashboard.overview.performance"),
    getTranslations("Dashboard.analytics"),
    getFormatter(),
    getStoreAnalytics(storeId, DEFAULT_RANGE),
  ]);
  const kpis = METRICS.map((key) => analytics?.kpis.find((kpi) => kpi.key === key)).filter(
    (kpi): kpi is Kpi => Boolean(kpi),
  );
  const show = (value: Kpi["value"]) =>
    value === null ? "—" : typeof value === "object" ? value.formatted : format.number(value);

  return (
    <OverviewPanel title={t("title")} linkLabel={t("all")} href="/dashboard/analytics">
      {kpis.length === 0 ? (
        <p className="text-sm text-muted-foreground">{ta("loadError")}</p>
      ) : (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-6 xl:grid-cols-4">
          {kpis.map((kpi) => (
            <div key={kpi.key}>
              <dt className="text-xs font-semibold text-muted-foreground">{kpi.label}</dt>
              <dd>
                <p className="mb-1 mt-1 text-xl font-bold tabular-nums text-foreground md:text-2xl">{show(kpi.value)}</p>
                <ChangeBadge percent={kpi.change_percent} />
              </dd>
            </div>
          ))}
        </dl>
      )}
    </OverviewPanel>
  );
}
