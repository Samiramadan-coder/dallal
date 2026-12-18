"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { trackContact } from "@/lib/track-contact";
import { useTranslations } from "next-intl";
import { Navigation, Phone } from "lucide-react";
import type { StoreBranch } from "@/types/store-page";
import BranchHours from "./branch-hours";
import Pulse from "@/components/motion/pulse";

// Leaflet needs `window`: load the map in the browser only
const StoresMap = dynamic(() => import("@/components/nearby-stores/stores-map"), {
  ssr: false,
  loading: () => <Pulse className="size-full bg-[#F2EEE6]" />,
});

const outline =
  "inline-flex items-center gap-1.5 rounded-lg border border-[rgba(27,107,74,0.2)] px-3 py-1.5 text-xs font-semibold text-[#1B6B4A] hover:bg-[rgba(27,107,74,0.06)]";

// The store's approved branches, numbered like their map markers
export default function StoreBranches({
  storeName,
  branches,
}: {
  storeName: string;
  branches: StoreBranch[];
}) {
  const t = useTranslations("StoreProfile.branches");
  const tMap = useTranslations("NearbyStores");
  const [selectedId, setSelectedId] = useState<string | null>(
    branches.length === 1 ? String(branches[0].id) : null,
  );

  const title = (branch: StoreBranch) =>
    branch.name ?? (branch.is_main ? t("main") : branch.city.name);

  const pins = branches.map((branch) => ({
    id: String(branch.id),
    lat: branch.lat,
    lng: branch.lng,
    initials: "",
    name: `${storeName} · ${title(branch)}`,
  }));

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ol className="flex flex-col gap-3">
        {branches.map((branch, i) => {
          const selected = String(branch.id) === selectedId;
          return (
            <li
              key={branch.id}
              onClick={() => setSelectedId(String(branch.id))}
              className={cn(
                "rounded-xl border p-3.5",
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
                  <p className="text-sm font-semibold text-foreground">{title(branch)}</p>
                  <p className="text-xs text-muted-foreground">
                    {branch.city.name} · {branch.address}
                  </p>
                </div>
                {branch.open_now !== null && (
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                      branch.open_now
                        ? "bg-[rgba(27,107,74,0.1)] text-[#1B6B4A]"
                        : "bg-black/5 text-muted-foreground",
                    )}
                  >
                    {branch.open_now ? t("openNow") : t("closed")}
                  </span>
                )}
              </div>

              <BranchHours
                hours={branch.hours}
                label={t("hoursFor", { area: title(branch) })}
                open={branches.length === 1}
              />

              <div className="mt-3 flex flex-wrap gap-2">
                {branch.phone && (
                  <a
                    href={`tel:${branch.phone}`}
                    dir="ltr"
                    onClick={() => trackContact("call_click", { branch_id: branch.id })}
                    className={outline}
                  >
                    <Phone className="size-3.5" />
                    {branch.phone}
                  </a>
                )}
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${branch.lat},${branch.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackContact("directions_click", { branch_id: branch.id })}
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
            stores={pins}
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
