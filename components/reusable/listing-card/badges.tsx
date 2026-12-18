import { TrendingDown, TrendingUp, Zap } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ListingCardBadge } from "@/types/search";

// Badge keys come from the API, already labelled. verified_merchant shows on
// the seller's row instead (see meta-row)
const ON_PHOTO: Record<string, string> = {
  pinned: "bg-[#1B6B4A] text-card-foreground",
  featured: "bg-primary text-background",
  lab_grown: "bg-background/80 text-card-foreground",
  accessory: "bg-background/80 text-card-foreground",
};

const ON_PRICE: Record<string, { icon: typeof Zap; className: string }> = {
  live: { icon: Zap, className: "text-[#1B6B4A]" },
  great_price: { icon: TrendingDown, className: "text-[#15803D]" },
  fair_price: { icon: TrendingDown, className: "text-[#1B6B4A]" },
  above_market: { icon: TrendingUp, className: "text-[#B45309]" },
};

export function PhotoBadges({
  badges,
  children,
}: {
  badges: ListingCardBadge[];
  // Extra chips under the badges
  children?: React.ReactNode;
}) {
  return (
    <div className="absolute top-3 inset-s-3 z-10 flex flex-col items-start gap-1.5">
      {badges.map(
        (badge) =>
          ON_PHOTO[badge.key] && (
            <span
              key={badge.key}
              className={cn(
                "rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest shadow-md",
                ON_PHOTO[badge.key],
              )}
            >
              {badge.label}
            </span>
          ),
      )}
      {children}
    </div>
  );
}

export function PriceBadges({ badges }: { badges: ListingCardBadge[] }) {
  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
      {badges.map((badge) => {
        const style = ON_PRICE[badge.key];
        if (!style) return null;
        const Icon = style.icon;
        return (
          <span
            key={badge.key}
            className={cn(
              "inline-flex items-center gap-1 text-[10px] font-semibold",
              style.className,
            )}
          >
            <Icon className="size-3" />
            {badge.label}
          </span>
        );
      })}
    </div>
  );
}
