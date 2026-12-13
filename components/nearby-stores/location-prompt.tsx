"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { LocateFixed } from "lucide-react";

import { useGeolocation } from "@/hook/use-geolocation";
import { useRouter } from "@/i18n/navigation";

// Asks for the location once, and says where the map opens without it
export default function LocationPrompt({
  hasLocation,
  outside,
  city,
  country,
}: {
  hasLocation: boolean;
  // Located, but not in this country
  outside: boolean;
  city: string | null;
  country: string;
}) {
  const t = useTranslations("NearbyStores");
  const router = useRouter();
  const { request, isLocating } = useGeolocation();
  const asked = useRef(false);

  useEffect(() => {
    if (hasLocation || asked.current) return;
    asked.current = true;
    request().then((shared) => {
      if (shared) router.refresh();
    });
  }, [hasLocation, request, router]);

  if (hasLocation && !outside) return null;

  const message = isLocating
    ? t("locating")
    : outside
      ? t("outside", { country, city: city ?? country })
      : t("locationOff", { city: city ?? country });

  return (
    <p
      role="status"
      className="mb-4 flex items-center gap-2 rounded-lg bg-[#F2EAD6] px-3 py-2 text-xs text-[#6B5A2E]"
    >
      <LocateFixed className="size-3.5 shrink-0" />
      {message}
    </p>
  );
}
