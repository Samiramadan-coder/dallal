import type { Kpi, MetricKey, SeriesRow } from "@/types/analytics";

import KpiCard from "./kpi-card";

// Big daily counts read as lines; the small ones as bars
const LINE_METRICS: readonly string[] = [
  "store_visits",
  "listing_views",
  "map_impressions",
  "map_pin_taps",
] satisfies MetricKey[];
// Shown with the sales report instead
const SALES_METRICS: readonly string[] = [
  "sales",
  "deals_completed",
  "purchases",
  "sales_amount",
] satisfies MetricKey[];

export function splitKpis(kpis: Kpi[]) {
  return {
    lines: kpis.filter((kpi) => LINE_METRICS.includes(kpi.key)),
    // Anything new on the API lands here
    bars: kpis.filter((kpi) => !LINE_METRICS.includes(kpi.key) && !SALES_METRICS.includes(kpi.key)),
  };
}

export default function KpiGrid({
  kpis,
  series,
  kind,
}: {
  kpis: Kpi[];
  series: SeriesRow[];
  kind: "line" | "bar";
}) {
  if (kpis.length === 0) return null;
  return (
    <div className={kind === "line" ? "grid gap-4 md:grid-cols-2" : "grid gap-4 md:grid-cols-2 xl:grid-cols-3"}>
      {kpis.map((kpi) => (
        <KpiCard key={kpi.key} kpi={kpi} series={series} kind={kind} />
      ))}
    </div>
  );
}
