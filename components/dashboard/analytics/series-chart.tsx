"use client";

import { useRef, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { axisTicks, dayLabels } from "./chart-scale";

export type ChartKind = "line" | "bar";

// One metric per day of the period. Lines for the big counts (visits,
// views, map), thin bars for the small ones. The SVG is stretched to the
// box and mirrored in Arabic, so time runs the way the page reads; text
// stays in HTML so it never stretches
export default function SeriesChart({
  label,
  dates,
  values,
  kind,
  color,
  currency,
}: {
  label: string;
  // YYYY-MM-DD
  dates: string[];
  values: number[];
  kind: ChartKind;
  color: string;
  // Amounts (sales_amount) instead of counts
  currency?: string;
}) {
  const t = useTranslations("Dashboard.analytics.chart");
  const format = useFormatter();
  const box = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const n = values.length;
  const ticks = axisTicks(Math.max(0, ...values));
  const top = ticks[ticks.length - 1] || 1;
  const show = (value: number) =>
    format.number(value, currency ? { style: "currency", currency, maximumFractionDigits: 0 } : undefined);
  const day = (date: string, month: "short" | "long" = "short") =>
    format.dateTime(new Date(`${date}T00:00:00Z`), { day: "numeric", month, timeZone: "UTC" });
  const y = (value: number) => 100 - (value / top) * 100;
  // The middle of day i's slot, in percent of the width
  const at = (i: number) => ((i + 0.5) / n) * 100;

  function onMove(event: React.PointerEvent) {
    const rect = box.current?.getBoundingClientRect();
    if (!rect || n === 0) return;
    const rtl = getComputedStyle(box.current!).direction === "rtl";
    const offset = rtl ? rect.right - event.clientX : event.clientX - rect.left;
    setHover(Math.min(n - 1, Math.max(0, Math.floor((offset / rect.width) * n))));
  }

  if (n === 0) return null;
  const total = values.reduce((sum, value) => sum + value, 0);

  return (
    <figure className="mt-4">
      <div className="relative h-36">
        {/* Grid and the scale, recessive */}
        {ticks.map((tick) => (
          <div
            key={tick}
            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[#ece6d8]"
            style={{ top: `${y(tick)}%` }}
          >
            <span className="absolute -top-2 inset-e-0 text-[10px] leading-none text-[#a39d8c] tabular-nums">
              {format.number(tick, { notation: "compact" })}
            </span>
          </div>
        ))}

        <div
          ref={box}
          className="absolute inset-y-0 inset-s-0 inset-e-8 touch-none"
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHover(null)}
          role="img"
          aria-label={t("summary", { label, total: show(total) })}
        >
          <svg
            viewBox={`0 0 ${n} 100`}
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible rtl:-scale-x-100"
            aria-hidden
          >
            {kind === "line" ? (
              <polyline
                points={values.map((value, i) => `${i + 0.5},${y(value)}`).join(" ")}
                fill="none"
                stroke={color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            ) : (
              values.map((value, i) => (
                <rect
                  key={dates[i]}
                  x={i + 0.18}
                  width={0.64}
                  y={y(value)}
                  height={100 - y(value)}
                  fill={color}
                  opacity={hover === null || hover === i ? 1 : 0.45}
                />
              ))
            )}
          </svg>

          {hover !== null && (
            <>
              <div
                className="pointer-events-none absolute inset-y-0 w-px bg-[#1a1a1a]/15"
                style={{ insetInlineStart: `${at(hover)}%` }}
              />
              {kind === "line" && (
                <span
                  className="pointer-events-none absolute size-2.5 -translate-y-1/2 rounded-full border-2 border-white ltr:-translate-x-1/2 rtl:translate-x-1/2"
                  style={{ insetInlineStart: `${at(hover)}%`, top: `${y(values[hover])}%`, background: color }}
                />
              )}
              <div
                className={cn(
                  "pointer-events-none absolute -top-2 z-10 -translate-y-full whitespace-nowrap rounded-lg bg-[#0f2a1f] px-2.5 py-1.5 text-xs text-white shadow-lg",
                  at(hover) > 60 ? "ltr:-translate-x-full rtl:translate-x-full" : "",
                )}
                style={{ insetInlineStart: `${at(hover)}%` }}
              >
                <span className="block text-[10px] text-white/70">{day(dates[hover], "long")}</span>
                <span className="font-bold tabular-nums">{show(values[hover])}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* A few days along the bottom */}
      <div className="relative me-8 mt-2 h-4 text-[10px] text-[#a39d8c]">
        {dayLabels(n).map((i) => (
          <span
            key={dates[i]}
            className="absolute whitespace-nowrap ltr:-translate-x-1/2 rtl:translate-x-1/2"
            style={{ insetInlineStart: `${at(i)}%` }}
          >
            {day(dates[i])}
          </span>
        ))}
      </div>

      {/* The same figures for screen readers */}
      <table className="sr-only">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">{t("date")}</th>
            <th scope="col">{t("value")}</th>
          </tr>
        </thead>
        <tbody>
          {dates.map((date, i) => (
            <tr key={date}>
              <td>{day(date, "long")}</td>
              <td>{show(values[i])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
