"use client";

import dynamic from "next/dynamic";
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
// opens its store page
export default function StoresNearMap() {
  const t = useTranslations("NearbyStores");
  const router = useRouter();

  return (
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
  );
}
