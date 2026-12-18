"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";
import { useGeolocation } from "@/hook/use-geolocation";
import { Spinner } from "@/components/ui/spinner";
import AnimatedAmount from "@/components/landing/animated-amount";
import { useBrowseFilters } from "@/providers/browse-filters";
import { sortOptions, type SortOption } from "@/lib/browse-params";
import MobileFilters from "./mobile-filters";
import SaveSearch from "./save-search";
import ViewToggle from "./view-toggle";

export default function Toolbar({
  count,
  simple = false,
}: {
  // Listings shown; defaults to the browse results
  count?: number;
  // Count, filters and sort only: no saved search or layout switch
  simple?: boolean;
}) {
  const t = useTranslations("Browse.toolbar");
  const { filters, setFilters, total, isPending } = useBrowseFilters();
  const shown = count ?? total;
  const tLocation = useTranslations("Browse.location");
  const { request, hasLocation, isLocating } = useGeolocation();

  const sortBy = async (sort: SortOption) => {
    // Distances need the visitor's location: ask now, on demand
    if (sort === "nearest" && !hasLocation() && !(await request())) {
      toast.error(tLocation("denied"));
      return;
    }
    setFilters({ sort: sort === "recommended" ? null : sort });
  };

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <p className="flex items-center gap-2 text-sm text-[#4A4840]">
        <span aria-hidden>
          <AnimatedAmount
            value={shown}
            format={(value) => t("results", { count: Math.round(value) })}
          />
        </span>
        {/* Announces the final count only, not each step of the animation */}
        <span className="sr-only" aria-live="polite">
          {t("results", { count: shown })}
        </span>
        {(isPending || isLocating) && <Spinner className="size-3.5 text-[#1B6B4A]" />}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <MobileFilters count={shown} />

        {!simple && <SaveSearch />}

        <Select
          value={filters.sort}
          onValueChange={(v) => sortBy(v as SortOption)}
        >
          <SelectTrigger
            aria-label={t("sortBy")}
            className="rounded-lg border border-[rgba(27,107,74,0.2)] bg-white px-3 text-sm font-semibold text-foreground focus-visible:border-[#1B6B4A] focus-visible:ring-[rgba(27,107,74,0.12)] data-[size=default]:h-9.5"
          >
            {/* Label given directly, so it shows before hydration too */}
            <SelectValue>{t(`sort.${filters.sort}`)}</SelectValue>
          </SelectTrigger>
          <SelectContent position="popper" align="end">
            {sortOptions.map((option) => (
              <SelectItem key={option} value={option}>
                {t(`sort.${option}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {!simple && <ViewToggle />}
      </div>
    </div>
  );
}
