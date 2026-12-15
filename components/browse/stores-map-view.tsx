"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import BranchList from "@/components/nearby-stores/branch-list";
import StorePanel from "@/components/nearby-stores/card/store-panel";
import { toPins } from "@/components/nearby-stores/to-pins";
import { useMapEvents } from "@/components/nearby-stores/use-map-events";
import { Link } from "@/i18n/navigation";
import { useBrowseFilters } from "@/providers/browse-filters";
import type { MapBranches } from "@/types/map";
import Pulse from "@/components/motion/pulse";

// Leaflet needs `window`: load the map in the browser only
const StoresMap = dynamic(() => import("@/components/nearby-stores/stores-map"), {
  ssr: false,
  loading: () => <Pulse className="size-full bg-[#F2EEE6]" />,
});

// The browse page's map view: the stores matching the category and city, on
// the map and as a list. Picking one opens its card
export default function StoresMapView({
  branches,
  fromUser,
}: {
  // null = the API call failed
  branches: MapBranches | null;
  // Whether distances are measured from the visitor
  fromUser: boolean;
}) {
  const t = useTranslations("NearbyStores");
  const { filters } = useBrowseFilters();
  const [picked, setPicked] = useState<number | null>(null);
  const track = useMapEvents();
  const stores = useMemo(() => branches?.data ?? [], [branches]);
  const pins = useMemo(() => toPins(stores), [stores]);
  // A filter may have dropped the picked store
  const selectedId = stores.some((s) => s.id === picked) ? picked : null;

  if (!branches) {
    return <p className="text-sm text-muted-foreground">{t("loadError")}</p>;
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-muted-foreground">
          {t("count", { count: branches.total })}
        </p>
        <Link
          href={{
            pathname: "/nearby-stores",
            query: filters.category ? { category: filters.category } : {},
          }}
          className="font-semibold text-[#1B6B4A] hover:underline"
        >
          {t("openFullMap")}
        </Link>
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        <div className="relative isolate h-100 overflow-hidden rounded-2xl border border-[rgba(27,107,74,0.12)] xl:col-span-3 xl:h-150">
          <StoresMap
            // Fits the view to the stores again when they change
            key={pins.map((pin) => pin.id).join()}
            stores={pins}
            selectedId={selectedId === null ? null : String(selectedId)}
            onSelect={(id) => {
              setPicked(Number(id));
              track("pin_tap", [Number(id)]);
            }}
            onVisible={(ids) => track("impression", ids.map(Number))}
            zoomInLabel={t("zoomIn")}
            zoomOutLabel={t("zoomOut")}
            fit
          />
        </div>

        {/* The padding keeps the cards' shadows and the scrollbar apart */}
        <div className="scrollbar-soft -m-1 max-h-152 min-w-0 overflow-y-auto p-1 pe-2.5 xl:col-span-2">
          {selectedId === null ? (
            <BranchList
              branches={stores}
              fromUser={fromUser}
              onSelect={setPicked}
              className="grid-cols-1 sm:grid-cols-1"
            />
          ) : (
            <StorePanel
              key={selectedId}
              branchId={selectedId}
              withLocation={fromUser}
              onClose={() => setPicked(null)}
              onDirections={() => track("directions_tap", [selectedId])}
            />
          )}
        </div>
      </div>
    </div>
  );
}
