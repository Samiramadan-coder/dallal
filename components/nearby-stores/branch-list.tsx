"use client";

import { useTranslations } from "next-intl";
import { Star } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { MapBranch } from "@/types/map";
import BranchLogo from "./branch-logo";
import { useDistanceLabel } from "./distance";

// "View in list": the pins in the API's order, distance then rating
export default function BranchList({
  branches,
  fromUser,
  onSelect,
  className,
}: {
  branches: MapBranch[];
  fromUser: boolean;
  onSelect: (id: number) => void;
  className?: string;
}) {
  const t = useTranslations("NearbyStores");
  const distanceLabel = useDistanceLabel(fromUser);

  return (
    <ul className={cn("grid gap-3 sm:grid-cols-2", className)}>
      {branches.map((branch) => (
        <li
          key={branch.id}
          className="relative flex items-center gap-3 rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white p-3 text-foreground shadow-sm hover:border-[rgba(27,107,74,0.3)]"
        >
          <BranchLogo name={branch.name} logo={branch.logo_url} vip={branch.vip} />
          <div className="min-w-0 flex-1">
            <h3 className="flex items-center gap-1.5 text-sm font-bold">
              {/* The whole row opens the card */}
              <button
                type="button"
                onClick={() => onSelect(branch.id)}
                className="truncate text-start after:absolute after:inset-0"
              >
                {branch.name}
              </button>
              {branch.vip && (
                <span className="rounded-full bg-[#F2EAD6] px-1.5 text-[10px] font-bold text-[#8A6D1F]">
                  {t("vip")}
                </span>
              )}
            </h3>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
              {branch.open_now !== null && (
                <span className={cn("font-semibold", branch.open_now && "text-[#1B6B4A]")}>
                  {branch.open_now ? t("card.openNow") : t("card.closed")}
                </span>
              )}
              {branch.rating !== null && (
                <span className="inline-flex items-center gap-1">
                  <Star className="size-3 fill-primary text-primary" />
                  {branch.rating}
                </span>
              )}
              {branch.distance_km !== null && (
                <span>{distanceLabel(branch.distance_km)}</span>
              )}
            </p>
          </div>
          {/* The store page redirects ids to the slug */}
          <Link
            href={`/store/${branch.store_id}`}
            className="relative shrink-0 rounded-lg bg-[#1B6B4A] px-3 py-2 text-xs font-bold text-white hover:bg-[#165a3e]"
          >
            {t("card.viewStore")}
          </Link>
        </li>
      ))}
    </ul>
  );
}
