"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import StoreCard from "@/components/nearby-stores/store-card";
import { mapStores } from "@/constants/nearby-stores";

// Leaflet needs `window`: load the map in the browser only
const StoresMap = dynamic(() => import("@/components/nearby-stores/stores-map"), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse bg-[#F2EEE6]" />,
});

const ring = "0 0 0 2px rgba(212,175,55,1)";

// The browse page's map view: stores on the map and as cards. Picking one in
// either place highlights it in both.
// TODO: mock stores until the stores-map API (DH-74) returns the matching ones
export default function StoresMapView() {
  const t = useTranslations("NearbyStores");
  const reduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Brings the picked store's card to the top of the list, not the page
  useEffect(() => {
    const list = listRef.current;
    const card = list?.querySelector<HTMLElement>(
      `[data-store="${selectedId}"]`,
    );
    if (!list || !card) return;
    list.scrollTo({
      top: card.offsetTop - 4,
      behavior: reduced ? "auto" : "smooth",
    });
  }, [selectedId, reduced]);

  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground">
        {t("count", { count: mapStores.length })}
      </p>

      <div className="grid gap-5 xl:grid-cols-5">
        <div className="relative isolate h-100 overflow-hidden rounded-2xl border border-[rgba(27,107,74,0.12)] xl:col-span-3 xl:h-150">
          <StoresMap
            stores={mapStores}
            selectedId={selectedId}
            onSelect={setSelectedId}
            zoomInLabel={t("zoomIn")}
            zoomOutLabel={t("zoomOut")}
            fit
          />
        </div>

        <ul
          ref={listRef}
          className="relative flex max-h-150 flex-col gap-3 overflow-y-auto p-1 xl:col-span-2"
        >
          {mapStores.map((store) => {
            const selected = store.id === selectedId;
            return (
              <motion.li
                key={store.id}
                data-store={store.id}
                onClick={() => setSelectedId(store.id)}
                onFocus={() => setSelectedId(store.id)}
                initial={false}
                // Two quick pulses, then the ring stays
                animate={{
                  boxShadow: selected
                    ? [ring, "0 0 0 5px rgba(212,175,55,0.35)", ring]
                    : "0 0 0 0px rgba(212,175,55,0)",
                }}
                transition={{ duration: 0.5 }}
                className={cn("shrink-0 rounded-2xl", selected && "z-1")}
              >
                <StoreCard store={store} />
              </motion.li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
