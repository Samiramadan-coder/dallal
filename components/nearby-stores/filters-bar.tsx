"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import type { useQueryStates } from "nuqs";

import { distances, toggles, type nearbyParsers } from "@/lib/nearby-stores-params";
import { cn } from "@/lib/utils";
import FilterSelect from "./filter-select";

// Radix Select items can't have an empty value: stands for "no category" and
// for "my location"
const ALL = "all";

type Query = ReturnType<typeof useQueryStates<typeof nearbyParsers>>;

export default function FiltersBar({
  params,
  setParams,
  categories,
  cities,
  pickedCity,
  city,
  hasLocation,
}: {
  params: Query[0];
  setParams: Query[1];
  categories: { key: string; name: string }[];
  cities: { id: number; name: string }[];
  pickedCity: number | null;
  city: string | null;
  hasLocation: boolean;
}) {
  const t = useTranslations("NearbyStores.filters");
  const distanceOptions = distances.map((d) => ({
    value: d,
    label: d === "city" ? t("wholeCity") : t("within", { km: Number(d) }),
  }));
  const cityOptions = [
    ...(hasLocation ? [{ value: ALL, label: t("myLocation") }] : []),
    ...cities.map((c) => ({ value: String(c.id), label: c.name })),
  ];
  // Without a location, the select shows the city the map fell back to
  const cityValue = pickedCity
    ? String(pickedCity)
    : hasLocation
      ? ALL
      : String(cities.find((c) => c.name === city)?.id ?? "");

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {cities.length > 0 && (
        <FilterSelect
          label={t("city")}
          value={cityValue}
          options={cityOptions}
          onChange={(v) =>
            setParams({ city: v === ALL ? null : Number(v), bbox: null })
          }
        />
      )}
      <FilterSelect
        label={t("category")}
        value={params.category || ALL}
        options={[
          { value: ALL, label: t("allCategories") },
          ...categories.map((c) => ({ value: c.key, label: c.name })),
        ]}
        onChange={(v) => setParams({ category: v === ALL ? null : v })}
      />
      <FilterSelect
        label={t("distance")}
        value={params.distance}
        options={distanceOptions}
        onChange={(v) =>
          setParams({
            distance: v === "city" ? null : (v as (typeof distances)[number]),
            bbox: null,
          })
        }
      />

      {toggles.map((key) => (
        <button
          key={key}
          type="button"
          aria-pressed={params[key]}
          onClick={() => setParams({ [key]: params[key] ? null : true })}
          className={cn(
            "h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors",
            params[key]
              ? "border-[#1B6B4A] bg-[#1B6B4A] text-white"
              : "border-[rgba(27,107,74,0.2)] bg-white text-[#1B6B4A] hover:bg-[rgba(27,107,74,0.04)]",
          )}
        >
          {t(key)}
        </button>
      ))}

      <div className="relative ms-auto w-full sm:w-64">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={params.q}
          onChange={(e) => setParams({ q: e.target.value || null })}
          placeholder={t("searchArea")}
          aria-label={t("searchArea")}
          className="h-9 w-full rounded-full border border-[rgba(27,107,74,0.2)] bg-white ps-9 pe-3 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B6B4A]/40"
        />
      </div>
    </div>
  );
}
