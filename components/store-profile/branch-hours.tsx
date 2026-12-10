"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { OpeningHours, WeekDay } from "@/types/store-page";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableRow,
} from "@/components/ui/table";

// Date#getDay numbering; the Gulf week starts on Saturday
const DAYS: WeekDay[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const WEEK = [6, 0, 1, 2, 3, 4, 5];

// Today's weekday in the browser; -1 while server-rendering
const noop = () => () => {};
function useToday() {
  return useSyncExternalStore(noop, () => new Date().getDay(), () => -1);
}

function dayName(day: number, locale: string) {
  // 2000-01-02 was a Sunday (day 0)
  return new Intl.DateTimeFormat(locale, { weekday: "long" }).format(
    new Date(2000, 0, 2 + day),
  );
}

// "22:00" → "10:00 PM" / "10:00 م"
function formatTime(time: string, locale: string) {
  const [h, m] = time.split(":").map(Number);
  return new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2000, 0, 1, h, m)));
}

// A branch's week, from the API's { sun: [["10:00", "22:00"]], … }. A day
// can have a break (two ranges); a day left out is closed
export default function BranchHours({
  hours,
  label,
  open,
}: {
  hours: OpeningHours;
  // For screen readers: "Opening hours for Deira"
  label: string;
  open: boolean;
}) {
  const locale = useLocale();
  const t = useTranslations("StoreProfile.branches");
  const today = useToday();

  if (Object.keys(hours).length === 0) {
    return <p className="mt-3 text-xs text-muted-foreground">{t("noHours")}</p>;
  }

  return (
    <details className="group mt-3" open={open}>
      <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-xs font-semibold text-[#1B6B4A] [&::-webkit-details-marker]:hidden">
        <ChevronDown className="size-3.5 -rotate-90 transition-transform group-open:rotate-0 rtl:rotate-90 rtl:group-open:rotate-0" />
        {t("hours")}
      </summary>
      <Table containerClassName="mt-2 max-w-xs" className="text-xs">
        <TableCaption className="sr-only">{label}</TableCaption>
        <TableBody>
          {WEEK.map((day) => {
            const ranges = hours[DAYS[day]] ?? [];
            return (
              <TableRow
                key={day}
                className={cn(
                  "border-0 text-[#4A4840] hover:bg-transparent",
                  day === today && "font-bold text-foreground",
                )}
              >
                <TableHead
                  scope="row"
                  className="h-auto px-0 py-0.5 font-[inherit] text-inherit"
                >
                  {dayName(day, locale)}
                </TableHead>
                <TableCell className="px-0 py-0.5">
                  {ranges.length === 0
                    ? t("closedDay")
                    : ranges
                        .map(
                          ([from, to]) =>
                            `${formatTime(from, locale)} – ${formatTime(to, locale)}`,
                        )
                        .join(locale === "ar" ? "، " : ", ")}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </details>
  );
}
