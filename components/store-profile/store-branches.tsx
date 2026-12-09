"use client";

import dynamic from "next/dynamic";
import { useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown, Navigation, Phone } from "lucide-react";
import { formatHour, type MapStore } from "@/constants/nearby-stores";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableRow,
} from "@/components/ui/table";

// Leaflet needs `window`: load the map in the browser only
const StoresMap = dynamic(() => import("@/components/nearby-stores/stores-map"), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse bg-[#F2EEE6]" />,
});

// The UAE week starts on Saturday (Date#getDay numbering)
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

export default function StoreBranches({
  branches,
  opensAt,
}: {
  branches: MapStore[];
  opensAt: number;
}) {
  const locale = useLocale();
  const t = useTranslations("StoreProfile.branches");
  const tMap = useTranslations("NearbyStores");
  const tCities = useTranslations("Cities");
  const today = useToday();
  const [selectedId, setSelectedId] = useState<string | null>(
    branches.length === 1 ? branches[0].id : null,
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ol className="flex flex-col gap-3">
        {branches.map((branch, i) => {
          const selected = branch.id === selectedId;
          const hours = `${formatHour(opensAt, locale)} – ${formatHour(branch.closesAt, locale)}`;
          return (
            <li
              key={branch.id}
              onClick={() => setSelectedId(branch.id)}
              className={cn(
                "rounded-xl border p-3.5 transition-colors",
                selected
                  ? "border-[#1B6B4A] bg-[rgba(27,107,74,0.04)]"
                  : "border-[rgba(27,107,74,0.12)]",
              )}
            >
              <div className="flex items-start gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-background">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">
                    {tCities(branch.city)}
                  </p>
                  <p className="text-xs text-muted-foreground">{branch.area}</p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                    branch.open
                      ? "bg-[rgba(27,107,74,0.1)] text-[#1B6B4A]"
                      : "bg-black/5 text-muted-foreground",
                  )}
                >
                  {branch.open
                    ? t("openUntil", { time: formatHour(branch.closesAt, locale) })
                    : t("closed")}
                </span>
              </div>

              <details className="group mt-3" open={branches.length === 1}>
                <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-xs font-semibold text-[#1B6B4A] [&::-webkit-details-marker]:hidden">
                  <ChevronDown className="size-3.5 -rotate-90 transition-transform group-open:rotate-0 rtl:rotate-90 rtl:group-open:rotate-0" />
                  {t("hours")}
                </summary>
                <Table containerClassName="mt-2 max-w-xs" className="text-xs">
                  <TableCaption className="sr-only">
                    {t("hoursFor", { area: branch.area })}
                  </TableCaption>
                  <TableBody>
                    {WEEK.map((day) => (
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
                        <TableCell className="px-0 py-0.5">{hours}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </details>

              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={`tel:${branch.phone}`}
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(27,107,74,0.2)] px-3 py-1.5 text-xs font-semibold text-[#1B6B4A] hover:bg-[rgba(27,107,74,0.06)]"
                >
                  <Phone className="size-3.5" />
                  {branch.phone}
                </a>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${branch.lat},${branch.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B6B4A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#165a3e]"
                >
                  <Navigation className="size-3.5 rtl:-scale-x-100" />
                  {t("directions")}
                </a>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="relative isolate h-72 overflow-hidden rounded-xl bg-[#F2EEE6] lg:h-auto lg:min-h-80">
        <div className="absolute inset-0">
          <StoresMap
            stores={branches}
            selectedId={selectedId}
            onSelect={setSelectedId}
            zoomInLabel={tMap("zoomIn")}
            zoomOutLabel={tMap("zoomOut")}
            fit
            numbered
          />
        </div>
      </div>
    </div>
  );
}
