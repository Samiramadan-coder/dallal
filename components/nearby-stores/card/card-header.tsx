"use client";

import { useLocale, useTranslations } from "next-intl";
import { BadgeCheck, Star } from "lucide-react";

import { cn } from "@/lib/utils";
import type { MapCard } from "@/types/map";
import BranchLogo from "../branch-logo";
import { useDistanceLabel } from "../distance";
import { formatOpensAt } from "./opens-at";

export default function CardHeader({
  branch,
  store,
}: {
  branch: MapCard["branch"];
  store: MapCard["store"];
}) {
  const locale = useLocale();
  const t = useTranslations("NearbyStores");
  // The card only gets the visitor's own location
  const distanceLabel = useDistanceLabel(true);
  const rating = store.rating?.average;
  // Most addresses already end with the city
  const city = branch.city?.name;
  const place = [
    branch.address,
    city && branch.address?.includes(city) ? null : city,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <header>
      <div className="flex items-start gap-3 pe-6">
        <BranchLogo name={store.name} logo={store.logo_url} vip={store.vip} />
        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-1 text-sm font-bold">
            <span className="truncate">{store.name}</span>
            {store.verified && (
              <BadgeCheck
                className="size-3.5 shrink-0 text-[#1B6B4A]"
                aria-label={t("card.verified")}
              />
            )}
            {store.vip && (
              <span className="shrink-0 rounded-full bg-[#F2EAD6] px-1.5 text-[10px] font-bold text-[#8A6D1F]">
                {t("vip")}
              </span>
            )}
          </h3>
          <p className="text-xs text-muted-foreground">
            {place}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
            {rating != null && (
              <>
                <Star className="size-3 fill-primary text-primary" />
                <span className="font-semibold text-foreground">{rating}</span>
                <span>({store.rating!.count})</span>
              </>
            )}
            {branch.distance_km !== null && (
              <span>{distanceLabel(branch.distance_km)}</span>
            )}
          </p>
        </div>
      </div>

      {branch.open_now !== null && (
        <p
          className={cn(
            "mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
            branch.open_now
              ? "bg-[rgba(27,107,74,0.08)] text-[#1B6B4A]"
              : "bg-black/5 text-muted-foreground",
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              branch.open_now ? "bg-[#1B6B4A]" : "bg-muted-foreground",
            )}
          />
          {branch.open_now
            ? t("card.openNow")
            : branch.opens_at
              ? t("card.opensAt", { time: formatOpensAt(branch.opens_at, locale) })
              : t("card.closed")}
        </p>
      )}
    </header>
  );
}
