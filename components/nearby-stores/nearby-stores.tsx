"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { cn } from "@/lib/utils";
import StoreCard from "./store-card";
import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { mapStores } from "@/constants/nearby-stores";
import { ArrowLeft, List, LocateFixed, Map as MapIcon, Search } from "lucide-react";
import { headingFont } from "@/constants/marketplace";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  parseAsBoolean,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";

// Leaflet needs `window`: load the map in the browser only
const StoresMap = dynamic(() => import("./stores-map"), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse bg-[#F2EEE6]" />,
});

const views = ["map", "list"] as const;
const distances = ["1", "5", "10", "city"] as const;
const toggles = ["open", "rating", "buysGold", "delivers"] as const;

const click = { history: "push" } as const;
const typing = { history: "replace" } as const;

// Filters only write the URL; the stores API will return the matching stores
const parsers = {
  view: parseAsStringLiteral(views).withDefault("map").withOptions(click),
  category: parseAsString.withDefault("").withOptions(click),
  distance: parseAsStringLiteral(distances).withDefault("city").withOptions(click),
  open: parseAsBoolean.withDefault(false).withOptions(click),
  rating: parseAsBoolean.withDefault(false).withOptions(click),
  buysGold: parseAsBoolean.withDefault(false).withOptions(click),
  delivers: parseAsBoolean.withDefault(false).withOptions(click),
  q: parseAsString.withDefault("").withOptions(typing),
};

const triggerClass =
  "rounded-lg border border-[rgba(27,107,74,0.2)] bg-white px-3 text-xs font-semibold text-foreground focus-visible:border-[#1B6B4A] focus-visible:ring-[rgba(27,107,74,0.12)] data-[size=default]:h-9";

// Radix Select items can't have an empty value: stands for "no category"
const ALL = "all";

export default function NearbyStores({
  categories,
  country,
}: {
  categories: { key: string; name: string }[];
  country: string;
}) {
  const locale = useLocale();
  const t = useTranslations("NearbyStores");
  const [params, setParams] = useQueryStates(parsers);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const distanceLabel = (d: (typeof distances)[number]) =>
    d === "city" ? t("filters.wholeCity") : t("filters.within", { km: Number(d) });
  const selected = mapStores.find((s) => s.id === selectedId);
  const stores = mapStores;

  return (
    <section aria-labelledby="nearby-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="nearby-title"
            className={cn(headingFont(locale), "text-2xl font-bold text-foreground")}
          >
            {t("title")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("count", { count: stores.length })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/browse"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[rgba(27,107,74,0.2)] bg-white px-3 text-sm font-semibold text-[#1B6B4A] hover:bg-[rgba(27,107,74,0.04)]"
          >
            <ArrowLeft className="size-4 rtl:rotate-180" />
            {t("listings")}
          </Link>
          <div
            role="group"
            aria-label={t("viewLabel")}
            className="flex rounded-lg border border-[rgba(27,107,74,0.2)] bg-white p-0.5"
          >
            {views.map((view) => {
              const Icon = view === "map" ? MapIcon : List;
              const active = params.view === view;
              return (
                <button
                  key={view}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setParams({ view })}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-semibold transition-colors",
                    active
                      ? "bg-[#1B6B4A] text-white"
                      : "text-muted-foreground hover:text-[#1B6B4A]",
                  )}
                >
                  <Icon className="size-4" />
                  {t(`views.${view}`)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Select
          value={params.category || ALL}
          onValueChange={(v) => setParams({ category: v === ALL ? null : v })}
        >
          <SelectTrigger aria-label={t("filters.category")} className={triggerClass}>
            {/* Label given directly, so it shows before hydration too */}
            <SelectValue>
              {categories.find((c) => c.key === params.category)?.name ??
                t("filters.allCategories")}
            </SelectValue>
          </SelectTrigger>
          <SelectContent position="popper" align="start">
            <SelectItem value={ALL}>{t("filters.allCategories")}</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.key} value={c.key}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={params.distance}
          onValueChange={(v) =>
            setParams({
              distance: v === "city" ? null : (v as (typeof distances)[number]),
            })
          }
        >
          <SelectTrigger aria-label={t("filters.distance")} className={triggerClass}>
            <SelectValue>{distanceLabel(params.distance)}</SelectValue>
          </SelectTrigger>
          <SelectContent position="popper" align="start">
            {distances.map((d) => (
              <SelectItem key={d} value={d}>
                {distanceLabel(d)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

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
            {t(`filters.${key}`)}
          </button>
        ))}

        <div className="relative ms-auto w-full sm:w-64">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={params.q}
            onChange={(e) => setParams({ q: e.target.value || null })}
            placeholder={t("filters.searchArea")}
            aria-label={t("filters.searchArea")}
            className="h-9 w-full rounded-full border border-[rgba(27,107,74,0.2)] bg-white ps-9 pe-3 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B6B4A]/40"
          />
        </div>
      </div>

      <p className="mb-4 flex items-center gap-2 rounded-lg bg-[#F2EAD6] px-3 py-2 text-xs text-[#6B5A2E]">
        <LocateFixed className="size-3.5 shrink-0" />
        {t("locationOff", { country })}
      </p>

      {params.view === "map" ? (
        <div className="relative isolate h-130 overflow-hidden rounded-2xl border border-[rgba(27,107,74,0.12)] md:h-150">
          <StoresMap
            stores={stores}
            selectedId={selectedId}
            onSelect={setSelectedId}
            zoomInLabel={t("zoomIn")}
            zoomOutLabel={t("zoomOut")}
          />
          {selected && (
            <div className="absolute inset-x-3 bottom-3 z-1000 max-h-[calc(100%-1.5rem)] overflow-y-auto rounded-2xl sm:inset-x-auto sm:bottom-auto sm:end-3 sm:top-3 sm:w-80">
              <StoreCard
                store={selected}
                onClose={() => setSelectedId(null)}
                className="shadow-xl"
              />
            </div>
          )}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <li key={store.id} className="flex">
              <StoreCard store={store} className="w-full" />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
