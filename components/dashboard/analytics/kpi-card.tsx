import { getFormatter, getTranslations } from "next-intl/server";

import { cardClass } from "@/components/account/profile/styles";
import type { Kpi, SeriesRow } from "@/types/analytics";
import type { Money } from "@/types/plans";

import ChangeBadge from "./change-badge";
import SeriesChart, { type ChartKind } from "./series-chart";

export const GREEN = "#1B6B4A";
export const GOLD = "#C9A24D";

function isMoney(value: Kpi["value"]): value is Money {
  return typeof value === "object" && value !== null;
}

// One metric: its total, the change against the previous period and the
// days of this one. The label comes from the API, in the page's language
export default async function KpiCard({
  kpi,
  series,
  kind,
}: {
  kpi: Kpi;
  series: SeriesRow[];
  kind: ChartKind;
}) {
  const [t, format] = await Promise.all([getTranslations("Dashboard.analytics"), getFormatter()]);
  const money = isMoney(kpi.value) ? kpi.value : null;
  const show = (value: Kpi["value"]) =>
    value === null ? "—" : isMoney(value) ? value.formatted : format.number(value);
  const key = kpi.key as keyof Omit<SeriesRow, "date">;

  return (
    <section className={cardClass}>
      <h3 className="text-xs font-semibold text-muted-foreground">{kpi.label}</h3>
      <p className="mt-1 text-[28px] font-bold leading-tight text-foreground tabular-nums">{show(kpi.value)}</p>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ChangeBadge percent={kpi.change_percent} />
        <p className="text-[11px] text-[#a39d8c]">{t("previous", { value: show(kpi.previous) })}</p>
      </div>
      <SeriesChart
        label={kpi.label}
        dates={series.map((row) => row.date)}
        values={series.map((row) => row[key] ?? 0)}
        kind={kind}
        color={kind === "line" ? GREEN : GOLD}
        currency={money?.currency}
      />
    </section>
  );
}
