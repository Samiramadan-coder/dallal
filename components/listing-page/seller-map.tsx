"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { MapPin, Navigation } from "lucide-react";

import { trackContact } from "@/lib/track-contact";
import { cn } from "@/lib/utils";
import type { ListingBranch } from "@/types/listing";
import Pulse from "@/components/motion/pulse";

// Leaflet needs `window`: load the map in the browser only
const StoresMap = dynamic(() => import("@/components/nearby-stores/stores-map"), {
  ssr: false,
  loading: () => <Pulse className="size-full bg-[#F0EADB]" />,
});

// The store's branch on a small map, with directions
export default function SellerMap({
  name,
  branch,
  openNow,
}: {
  name: string;
  branch: ListingBranch;
  // null when the branch has no hours
  openNow: boolean | null;
}) {
  const t = useTranslations("ListingPage.seller");
  const tBranches = useTranslations("StoreProfile.branches");
  const tMap = useTranslations("NearbyStores");
  const id = String(branch.id);

  return (
    <div className="mt-4 border-t border-[#EFE9D8] pt-4">
      <div className="mb-2 flex items-start justify-between gap-3 text-sm">
        <p className="flex min-w-0 items-start gap-1.5">
          <MapPin className="mt-0.5 size-4 shrink-0 text-[#1B6B4A]" aria-hidden />
          <span>
            {[branch.name, branch.address].filter(Boolean).join(" · ")}
            {branch.distance_km != null && (
              <span className="block text-xs text-[#8A8678]">{t("distance", { km: branch.distance_km })}</span>
            )}
          </span>
        </p>
        {openNow !== null && (
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-1 text-xs font-bold",
              openNow ? "bg-[#E4F2E9] text-[#17653F]" : "bg-black/5 text-[#8A8678]",
            )}
          >
            {openNow ? tBranches("openNow") : tBranches("closed")}
          </span>
        )}
      </div>

      {/* A glance at where it is: Directions is for getting around */}
      <div className="relative isolate h-36 overflow-hidden rounded-xl bg-[#F0EADB] [&_.leaflet-control-zoom]:hidden">
        <StoresMap
          stores={[{ id, lat: branch.lat, lng: branch.lng, initials: "", name }]}
          selectedId={id}
          onSelect={() => {}}
          zoomInLabel={tMap("zoomIn")}
          zoomOutLabel={tMap("zoomOut")}
          fit
        />
      </div>

      <a
        href={`https://www.google.com/maps/dir/?api=1&destination=${branch.lat},${branch.lng}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackContact("directions_click", { branch_id: branch.id })}
        className="mt-3 flex h-10 items-center justify-center gap-2 rounded-xl border border-[#D9D1BD] text-sm font-semibold hover:border-[#1B6B4A]"
      >
        <Navigation className="size-4 rtl:-scale-x-100" aria-hidden />
        {t("directions")}
      </a>
    </div>
  );
}
