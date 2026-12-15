"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { RotateCw } from "lucide-react";

import type { MapView as View } from "@/lib/map-query";
import type { MapBranch } from "@/types/map";
import { toPins } from "./to-pins";
import Pulse from "@/components/motion/pulse";

// Leaflet needs `window`: load the map in the browser only
const StoresMap = dynamic(() => import("./stores-map"), {
  ssr: false,
  loading: () => <Pulse className="size-full bg-[#F2EEE6]" />,
});

export default function MapView({
  branches,
  view,
  selectedId,
  onSelect,
  onVisible,
  onSearchArea,
  children,
}: {
  branches: MapBranch[];
  view: View | null;
  selectedId: number | null;
  onSelect: (id: number) => void;
  onVisible: (ids: number[]) => void;
  onSearchArea: (bbox: string) => void;
  // The store panel, over the map
  children: React.ReactNode;
}) {
  const t = useTranslations("NearbyStores");
  // Where the visitor moved to; the map never reloads by itself
  const [moved, setMoved] = useState<string | null>(null);
  const pins = useMemo(() => toPins(branches), [branches]);

  return (
    <div className="relative isolate h-130 overflow-hidden rounded-2xl border border-[rgba(27,107,74,0.12)] md:h-150">
      <StoresMap
        stores={pins}
        view={view}
        selectedId={selectedId === null ? null : String(selectedId)}
        onSelect={(id) => onSelect(Number(id))}
        onVisible={(ids) => onVisible(ids.map(Number))}
        onMoveEnd={setMoved}
        zoomInLabel={t("zoomIn")}
        zoomOutLabel={t("zoomOut")}
      />
      {moved && (
        <button
          type="button"
          onClick={() => {
            setMoved(null);
            onSearchArea(moved);
          }}
          className="absolute inset-s-1/2 top-3 z-1000 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#1B6B4A] shadow-lg hover:bg-[#F5EFE0] rtl:translate-x-1/2"
        >
          <RotateCw className="size-3.5" />
          {t("searchThisArea")}
        </button>
      )}
      {children}
    </div>
  );
}
