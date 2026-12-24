"use client";

import {
  headingFont,
  metals,
  PRICE_RANGES,
  TOLA_GRAMS,
  TROY_OUNCE_GRAMS,
  weightUnits,
  type PriceRange,
} from "@/constants/marketplace";
import { changeTrend, cn } from "@/lib/utils";
import { useMetal } from "./use-metal";
import { useCurrency } from "@/hook/use-currency";
import { useMetalRates } from "@/hook/use-metal-rates";
import { usePriceHistory } from "@/hook/use-price-history";
import { useMetalPrices } from "@/providers/metal-prices";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { TrendingDown, TrendingUp } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const HEAD =
  "h-auto px-0 py-2.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground";

// Formats an amount in the browse country's currency
function useMoney() {
  const { format } = useCurrency();
  return (value: number) => format(Number(value.toFixed(2)));
}

function Change({
  value,
  className,
}: {
  value: number | null;
  className?: string;
}) {
  // No previous close / not enough history yet: no percentage
  if (value === null) {
    return (
      <span className={cn("font-semibold text-muted-foreground", className)}>
        —
      </span>
    );
  }
  const trend = changeTrend(value);
  return (
    <span
      dir="ltr"
      className={cn(
        "inline-flex items-center gap-1 font-semibold",
        trend === "up"
          ? "text-[#15803D]"
          : trend === "down"
            ? "text-destructive"
            : "text-muted-foreground",
        className,
      )}
    >
      {trend === "up" ? (
        <TrendingUp className="size-3.5" />
      ) : trend === "down" ? (
        <TrendingDown className="size-3.5" />
      ) : null}
      {trend === "up" ? "+" : ""}
      {trend === "flat" ? "0.00" : value.toFixed(2)}%
    </span>
  );
}

function MetalTabs() {
  const t = useTranslations("MetalPrices");
  const [metal, setMetal] = useMetal();

  return (
    <div
      role="tablist"
      aria-label={t("chooseMetal")}
      className="inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-[#F5F0E8] p-1"
    >
      {metals.map((m) => (
        <button
          key={m}
          type="button"
          role="tab"
          aria-selected={metal === m}
          onClick={() => setMetal(m === "gold" ? null : m)}
          className={cn(
            "rounded-lg px-4 py-2 text-sm font-bold",
            metal === m
              ? "bg-[#1B6B4A] text-card-foreground shadow-sm"
              : "text-[#4A4840] hover:text-[#1B6B4A]",
          )}
        >
          {t(`metals.${m}`)}
        </button>
      ))}
    </div>
  );
}

function RateCards() {
  const locale = useLocale();
  const t = useTranslations("MetalPrices.cards");
  const [metal] = useMetal();
  const money = useMoney();
  const metalRates = useMetalRates();
  const rates = metalRates[metal];

  return (
    <ul
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2",
        // Every karat the API prices on one row (gold has five)
        rates.length >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4",
      )}
    >
      {rates.map((rate, i) => (
        <li
          key={rate.label}
          className={cn(
            "rounded-2xl border bg-white p-5 shadow-sm",
            i === 0
              ? "border-primary/50 shadow-[0_8px_30px_color-mix(in_srgb,var(--primary)_12%,transparent)]"
              : "border-[rgba(27,107,74,0.1)]",
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p
                className={cn(
                  headingFont(locale),
                  "text-2xl font-bold text-[#1B6B4A]",
                )}
              >
                {rate.label}
              </p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {t("pure", { value: rate.purity })}
              </p>
            </div>
            <Change value={rate.change} className="text-xs" />
          </div>

          <p className="mt-5 whitespace-nowrap">
            <span
              className={cn(
                headingFont(locale),
                "whitespace-nowrap text-3xl font-bold text-foreground",
                // Five cards a row: a size that keeps "AED 320.33" on one line
                rates.length >= 5 && "lg:text-2xl",
              )}
            >
              {money(rate.price)}
            </span>
            <span className="ms-1 text-xs text-muted-foreground">
              {t("perGram")}
            </span>
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {t("vsYesterday")}
          </p>

          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[rgba(27,107,74,0.08)] pt-4 text-xs">
            <div>
              <dt className="text-muted-foreground">{t("perTola")}</dt>
              <dd className="mt-0.5 font-bold text-foreground">
                {money(rate.price * TOLA_GRAMS)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t("perOunce")}</dt>
              <dd className="mt-0.5 font-bold text-foreground">
                {money(rate.price * TROY_OUNCE_GRAMS)}
              </dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  );
}

function PriceChart() {
  const { label: currency } = useCurrency();
  const locale = useLocale();
  const t = useTranslations("MetalPrices");
  const [metal] = useMetal();
  const money = useMoney();
  const metalRates = useMetalRates();
  const [range, setRange] = useState<PriceRange>("1m");
  const top = metalRates[metal][0];
  const { history, loading, error } = usePriceHistory(metal, top?.karat, range);
  const marketClosed = useMetalPrices()?.market_open === false;

  // A line needs two points; new countries/metals may have fewer
  const chart = useMemo(() => {
    const data = history?.points.map((p) => p.price) ?? [];
    if (data.length < 2) return null;
    const lo = Math.min(...data);
    const hi = Math.max(...data);
    const w = 600;
    const h = 200;
    const pad = 8;
    const pts = data.map((v, i) => [
      (i / (data.length - 1)) * w,
      pad + (1 - (v - lo) / (hi - lo || 1)) * (h - pad * 2),
    ]);
    const d = pts
      .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`)
      .join(" ");
    return { path: d, area: `${d} L${w},${h} L0,${h} Z` };
  }, [history]);

  // No prices for this metal (API down): nothing to chart
  if (!top) return null;

  return (
    <div className="rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white p-5 shadow-sm md:p-6">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2
            className={cn(
              headingFont(locale),
              "text-xl font-bold text-foreground",
            )}
          >
            {t("chart.title")}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("chart.subtitle", {
              metal: t(`metals.${metal}`),
              karat: top.label,
              currency,
            })}
          </p>
        </div>
        <div
          role="group"
          aria-label={t("chart.rangeLabel")}
          className="inline-flex max-w-full self-start overflow-x-auto scrollbar-none rounded-lg border border-[rgba(27,107,74,0.15)] p-0.5"
        >
          {PRICE_RANGES.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={range === r}
              onClick={() => setRange(r)}
              className={cn(
                "shrink-0 rounded-md px-2.5 py-1.5 text-xs font-bold sm:px-3",
                range === r
                  ? "bg-[#1B6B4A] text-card-foreground"
                  : "text-[#4A4840] hover:text-[#1B6B4A]",
              )}
            >
              {t(`chart.ranges.${r}`)}
            </button>
          ))}
        </div>
      </div>

      <div
        aria-busy={loading}
        className={cn(
          "relative h-56",
          loading && "opacity-50",
        )}
      >
        <svg
          viewBox="0 0 600 200"
          preserveAspectRatio="none"
          className="h-full w-full"
          role="img"
          aria-label={t("chart.title")}
        >
          <defs>
            <linearGradient id="mp-area" x1="0" x2="0" y1="0" y2="1">
              <stop
                offset="0%"
                style={{ stopColor: "var(--primary)", stopOpacity: 0.28 }}
              />
              <stop
                offset="100%"
                style={{ stopColor: "var(--primary)", stopOpacity: 0 }}
              />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((y) => (
            <line
              key={y}
              x1="0"
              x2="600"
              y1={200 * y}
              y2={200 * y}
              stroke="rgba(27,107,74,0.08)"
              strokeDasharray="4 4"
            />
          ))}
          {chart && (
            <>
              <path d={chart.area} fill="url(#mp-area)" />
              <path
                d={chart.path}
                fill="none"
                stroke="#1B6B4A"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
              />
            </>
          )}
        </svg>
        {!chart && !loading && (
          <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-xs text-muted-foreground">
            {t(
              error
                ? "chart.error"
                : range === "1d" && marketClosed
                  ? "chart.closed"
                  : "chart.empty",
            )}
          </p>
        )}
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-[rgba(27,107,74,0.08)] pt-4 text-xs">
        <div>
          <dt className="text-muted-foreground">
            {t("chart.change", { range: t(`chart.ranges.${range}`) })}
          </dt>
          <dd className="mt-0.5">
            {history ? <Change value={history.change_pct} /> : "–"}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("chart.low")}</dt>
          <dd className="mt-0.5 font-bold text-foreground">
            {history?.low ? money(history.low.amount) : "–"}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("chart.high")}</dt>
          <dd className="mt-0.5 font-bold text-foreground">
            {history?.high ? money(history.high.amount) : "–"}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function ConversionTable() {
  const { label: currency } = useCurrency();
  const locale = useLocale();
  const t = useTranslations("MetalPrices");
  const [metal] = useMetal();
  const money = useMoney();
  const metalRates = useMetalRates();
  const rates = metalRates[metal];

  return (
    <div className="rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white p-5 shadow-sm md:p-6">
      <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.25em] text-[#1B6B4A]">
        {t("conversion.eyebrow")}
      </p>
      <h2
        className={cn(headingFont(locale), "text-xl font-bold text-foreground")}
      >
        {t("conversion.title")}
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">
        {t("conversion.subtitle", { metal: t(`metals.${metal}`), currency })}
      </p>

      <Table
        containerClassName="mt-5 overflow-x-auto"
        className="text-xs sm:text-sm"
      >
        <TableHeader>
          <TableRow className="border-[rgba(27,107,74,0.1)] hover:bg-transparent">
            <TableHead scope="col" className={HEAD}>
              {t("conversion.weight")}
            </TableHead>
            {rates.map((r) => (
              <TableHead
                key={r.label}
                scope="col"
                className={cn(HEAD, "text-end")}
              >
                {r.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {weightUnits.map((unit) => (
            <TableRow
              key={unit.key}
              className="border-[rgba(27,107,74,0.06)]"
            >
              <TableHead
                scope="row"
                className="h-auto px-0 py-3 font-semibold text-foreground"
              >
                {t(`conversion.units.${unit.key}`)}
              </TableHead>
              {rates.map((r) => (
                <TableCell
                  key={r.label}
                  className="px-0 py-3 text-end text-[#4A4840]"
                >
                  {money(r.price * unit.grams)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="mt-4 text-[11px] text-muted-foreground">
        {t("conversion.note", { currency })}
      </p>
    </div>
  );
}

export default function PricesBoard() {
  return (
    <>
      <section className="pb-6 pt-10">
        <MetalTabs />
      </section>

      <section className="pb-10">
        <RateCards />
      </section>

      <section className="grid gap-5 pb-10 lg:grid-cols-2">
        <div className="flex min-w-0 *:min-w-0 *:flex-1">
          <PriceChart />
        </div>
        <div className="flex min-w-0 *:min-w-0 *:flex-1">
          <ConversionTable />
        </div>
      </section>
    </>
  );
}
