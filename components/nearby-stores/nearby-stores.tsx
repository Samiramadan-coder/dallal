"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useQueryStates } from "nuqs";
import { ArrowLeft, List, Map as MapIcon } from "lucide-react";

import { headingFont } from "@/constants/marketplace";
import { Link } from "@/i18n/navigation";
import type { MapView as View } from "@/lib/map-query";
import { nearbyParsers, views } from "@/lib/nearby-stores-params";
import { cn } from "@/lib/utils";
import type { MapBranches } from "@/types/map";
import BranchList from "./branch-list";
import StorePanel from "./card/store-panel";
import FiltersBar from "./filters-bar";
import LocationPrompt from "./location-prompt";
import MapView from "./map-view";
import { useMapEvents } from "./use-map-events";

export default function NearbyStores({
  categories,
  cities,
  country,
  branches,
  view,
  city,
  pickedCity,
  hasLocation,
  fromUser,
  outside,
}: {
  categories: { key: string; name: string }[];
  cities: { id: number; name: string }[];
  country: string;
  // null = the API call failed
  branches: MapBranches | null;
  view: View | null;
  // The city the map falls back to
  city: string | null;
  pickedCity: number | null;
  hasLocation: boolean;
  fromUser: boolean;
  outside: boolean;
}) {
  const locale = useLocale();
  const t = useTranslations("NearbyStores");
  const [isPending, startTransition] = useTransition();
  const [params, setParams] = useQueryStates(nearbyParsers, {
    startTransition,
  });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const track = useMapEvents();
  const stores = branches?.data ?? [];

  const panel = selectedId !== null && (
    <StorePanel
      key={selectedId}
      branchId={selectedId}
      withLocation={hasLocation && !outside}
      onClose={() => setSelectedId(null)}
      onDirections={() => track("directions_tap", [selectedId])}
    />
  );

  return (
    <section aria-labelledby="nearby-title" aria-busy={isPending}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="nearby-title"
            className={cn(
              headingFont(locale),
              "text-2xl font-bold text-foreground",
            )}
          >
            {t("title")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {branches ? t("count", { count: branches.total }) : t("loadError")}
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
            {views.map((option) => {
              const Icon = option === "map" ? MapIcon : List;
              const active = params.view === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setParams({ view: option })}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-semibold transition-colors",
                    active
                      ? "bg-[#1B6B4A] text-white"
                      : "text-muted-foreground hover:text-[#1B6B4A]",
                  )}
                >
                  <Icon className="size-4" />
                  {t(`views.${option}`)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <FiltersBar
        params={params}
        setParams={setParams}
        categories={categories}
        cities={cities}
        pickedCity={pickedCity}
        city={city}
        hasLocation={hasLocation && !outside}
      />

      <LocationPrompt
        hasLocation={hasLocation}
        outside={outside}
        city={city}
        country={country}
      />

      {branches?.truncated && (
        <p className="mb-4 text-xs text-muted-foreground">{t("truncated")}</p>
      )}

      <div className={cn("transition-opacity", isPending && "opacity-60")}>
        {params.view === "map" ? (
          <MapView
            branches={stores}
            view={view}
            selectedId={selectedId}
            onSelect={(id) => {
              setSelectedId(id);
              track("pin_tap", [id]);
            }}
            onVisible={(ids) => track("impression", ids)}
            onSearchArea={(bbox) => setParams({ bbox, distance: null })}
          >
            {panel && (
              <div className="absolute inset-x-3 bottom-3 z-1000 scrollbar-soft max-h-[calc(100%-1.5rem)] overflow-y-auto rounded-2xl sm:inset-x-auto sm:bottom-auto sm:inset-e-3 sm:top-3 sm:w-80">
                {panel}
              </div>
            )}
          </MapView>
        ) : (
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1">
              <BranchList
                branches={stores}
                fromUser={fromUser}
                onSelect={setSelectedId}
              />
            </div>
            {panel && (
              <div className="order-first lg:sticky lg:top-4 lg:order-last lg:w-80">
                {panel}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
