"use client";

import { Plus, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Switch } from "@/components/ui/switch";
import type { OpeningHours, WeekDay } from "@/types/store-page";

// The Gulf week starts on Saturday; Date#getDay numbering for the names
const WEEK: { day: WeekDay; index: number }[] = [
  { day: "sat", index: 6 },
  { day: "sun", index: 0 },
  { day: "mon", index: 1 },
  { day: "tue", index: 2 },
  { day: "wed", index: 3 },
  { day: "thu", index: 4 },
  { day: "fri", index: 5 },
];

const DEFAULT_RANGE: [string, string] = ["10:00", "22:00"];
const timeClass =
  "h-9 rounded-lg border border-[#dbe7e1] bg-white px-2 text-sm tabular-nums focus-visible:border-[#1B6B4A] focus-visible:outline-none";

function dayName(index: number, locale: string) {
  // 2000-01-02 was a Sunday (day 0)
  return new Intl.DateTimeFormat(locale, { weekday: "long" }).format(new Date(2000, 0, 2 + index));
}

// Each day open or closed, with one or more ranges (a break splits the day)
export default function HoursEditor({
  value,
  onChange,
}: {
  value: OpeningHours;
  onChange: (hours: OpeningHours) => void;
}) {
  const locale = useLocale();
  const t = useTranslations("Dashboard.storeSettings.branches.form");

  function setDay(day: WeekDay, ranges: [string, string][] | null) {
    const next = { ...value };
    if (ranges && ranges.length > 0) next[day] = ranges;
    else delete next[day];
    onChange(next);
  }

  return (
    <ul className="flex flex-col divide-y divide-[#efe8db] rounded-xl border border-[#efe8db]">
      {WEEK.map(({ day, index }) => {
        const ranges = value[day] ?? [];
        const open = ranges.length > 0;
        const name = dayName(index, locale);
        return (
          <li key={day} className="flex flex-wrap items-center gap-3 px-3 py-2.5">
            <Switch
              checked={open}
              aria-label={name}
              onCheckedChange={(on) => setDay(day, on ? [DEFAULT_RANGE] : null)}
            />
            <span className="w-24 text-sm font-semibold">{name}</span>
            {!open ? (
              <span className="text-sm text-muted-foreground">{t("closed")}</span>
            ) : (
              <div className="flex flex-1 flex-wrap items-center gap-2">
                {ranges.map(([from, to], i) => (
                  <span key={i} className="inline-flex items-center gap-1.5" dir="ltr">
                    <input
                      type="time"
                      value={from}
                      aria-label={`${name} ${t("opens")}`}
                      onChange={(e) =>
                        setDay(day, ranges.map((r, j) => (j === i ? [e.target.value, r[1]] : r)))
                      }
                      className={timeClass}
                    />
                    –
                    <input
                      type="time"
                      value={to}
                      aria-label={`${name} ${t("closes")}`}
                      onChange={(e) =>
                        setDay(day, ranges.map((r, j) => (j === i ? [r[0], e.target.value] : r)))
                      }
                      className={timeClass}
                    />
                    {ranges.length > 1 && (
                      <button
                        type="button"
                        aria-label={t("removeRange")}
                        onClick={() => setDay(day, ranges.filter((_, j) => j !== i))}
                        className="rounded-full p-1 text-muted-foreground hover:bg-black/5"
                      >
                        <X className="size-3.5" />
                      </button>
                    )}
                  </span>
                ))}
                {ranges.length < 3 && (
                  <button
                    type="button"
                    onClick={() => setDay(day, [...ranges, ["16:00", "22:00"]])}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B6B4A] hover:underline"
                  >
                    <Plus className="size-3.5" />
                    {t("addRange")}
                  </button>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
