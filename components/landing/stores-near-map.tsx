"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { mapStores } from "@/constants/nearby-stores";
import Pulse from "@/components/motion/pulse";

// Leaflet needs `window`: load the map in the browser only
const StoresMap = dynamic(() => import("@/components/nearby-stores/stores-map"), {
  ssr: false,
  loading: () => <Pulse className="size-full bg-card" />,
});

// The home page's map: same stores and markers as /nearby-stores; a marker
// opens its store page. Leaflet loads only once the map nears the screen,
// so it doesn't compete with the page's first load
export default function StoresNearMap() {
  const t = useTranslations("NearbyStores");
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="size-full">
      {near ? (
        <StoresMap
          stores={mapStores}
          selectedId={null}
          onSelect={(id) => {
            const store = mapStores.find((s) => s.id === id);
            if (store) router.push(`/store/${store.slug}`);
          }}
          zoomInLabel={t("zoomIn")}
          zoomOutLabel={t("zoomOut")}
        />
      ) : (
        <Pulse className="size-full bg-card" />
      )}
    </div>
  );
}
