import { getTranslations } from "next-intl/server";
import { Radio, Sparkles, TrendingDown, TrendingUp } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Listing } from "@/types/listing";
import type { ListingCardBadge } from "@/types/search";
import MaterialChip from "@/components/reusable/listing-card/material-chip";

const green = "border-[#BFDFCB] bg-[#E4F2E9] text-[#17653F]";
const gold = "border-[#E6CF8C] bg-[#FBF3DA] text-[#6B5210]";

// Badge keys as the search cards use them
const STYLES: Record<string, { icon?: typeof Radio; className: string }> = {
  live: { icon: Radio, className: green },
  featured: { icon: Sparkles, className: gold },
  lab_grown: { className: gold },
  accessory: { className: gold },
  great_price: { icon: TrendingDown, className: green },
  fair_price: { icon: TrendingDown, className: green },
  above_market: { icon: TrendingUp, className: "border-[#f3d9b8] bg-[#FDF3E6] text-[#B45309]" },
};

const PRICE_KEYS: Record<string, string> = {
  live: "live",
  below_market: "great_price",
  fair: "fair_price",
  above_market: "above_market",
};

// Live or fair price, lab-grown and accessory, from the listing's own fields
// until the API sends `badges` (featured only comes that way)
export default async function Badges({ listing }: { listing: Listing }) {
  const t = await getTranslations("ListingPage.badges");

  let badges: ListingCardBadge[] = listing.badges ?? [];
  if (!listing.badges) {
    const price = listing.badge ? PRICE_KEYS[listing.badge] : undefined;
    badges = [
      price && listing.badge_label ? { key: price, label: listing.badge_label } : null,
      listing.attributes.origin === "lab_grown" ? { key: "lab_grown", label: t("labGrown") } : null,
      listing.category_badge ? { key: "accessory", label: listing.category_badge } : null,
    ].filter((badge) => badge !== null);
  }
  badges = badges.filter((badge) => STYLES[badge.key]);

  const held = listing.status !== "active";
  const material = listing.material_status_label;
  if (!badges.length && !held && !material) return null;

  return (
    <ul className="flex flex-wrap items-center gap-2">
      {held && (
        <li className="rounded-full bg-[#F0EADB] px-3 py-1 text-xs font-bold">{listing.status_label}</li>
      )}
      {material && (
        <li>
          <MaterialChip status={listing.material_status} label={material} className="px-3 text-xs" />
        </li>
      )}
      {badges.map((badge) => {
        const { icon: Icon, className } = STYLES[badge.key];
        return (
          <li
            key={badge.key}
            className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold", className)}
          >
            {Icon && <Icon className="size-3.5" aria-hidden />}
            {badge.label}
          </li>
        );
      })}
    </ul>
  );
}
