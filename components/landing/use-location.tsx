"use client";

import { LocateFixed } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";

import { Spinner } from "@/components/ui/spinner";
import { useGeolocation } from "@/hook/use-geolocation";

// Shares the location, then renders the page again with what's nearest
export default function UseLocation() {
  const t = useTranslations("Home.latestNearYou");
  const tLocation = useTranslations("Browse.location");
  const router = useRouter();
  const { request, isLocating } = useGeolocation();

  return (
    <button
      type="button"
      disabled={isLocating}
      onClick={async () => {
        if (await request()) router.refresh();
        else toast.error(tLocation("denied"));
      }}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline disabled:opacity-60"
    >
      {isLocating ? <Spinner className="size-4" /> : <LocateFixed className="size-4" />}
      {t("useLocation")}
    </button>
  );
}
