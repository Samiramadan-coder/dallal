import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { BadgeCheck, Eye, ImageOff, MapPin, TrendingDown, TrendingUp, Zap } from "lucide-react";

import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { headingFont } from "@/constants/marketplace";
import { mediaUrl } from "@/lib/listing-media";
import SaveButton from "@/components/reusable/save-button";
import type { Listing, ListingBadge } from "@/types/listing";

const BADGES: Partial<Record<ListingBadge, { icon: typeof Zap; className: string }>> = {
  live: { icon: Zap, className: "text-[#1B6B4A]" },
  below_market: {
    icon: TrendingDown,
    className: "rounded-full border border-[rgba(21,128,61,0.2)] bg-[rgba(21,128,61,0.1)] px-2.5 py-1 text-[#15803D]",
  },
  above_market: { icon: TrendingUp, className: "text-[#8B6914]" },
};

// A listing from the API, as a card linking to /listing/{id}. Works in
// Server and Client Components
export default function ListingTile({ listing }: { listing: Listing }) {
  const t = useTranslations("ListingPage.card");
  const font = headingFont(useLocale());
  const cover = listing.media.find((media) => media.kind === "photo");
  const src = cover ? mediaUrl(cover.url) : null;
  const badge = listing.badge ? BADGES[listing.badge] : undefined;
  const held = listing.status === "reserved" || listing.status === "sold";
  const specs = [
    listing.karat && t("karat", { karat: listing.karat }),
    listing.weight_g && t("weight", { weight: listing.weight_g }),
  ].filter(Boolean) as string[];

  return (
    <article className="group relative flex flex-1 flex-col overflow-hidden rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white transition-all duration-300 hover:border-[rgba(27,107,74,0.3)] hover:shadow-[0_12px_48px_rgba(27,107,74,0.14)]">
      <Link href={`/listing/${listing.id}`} aria-label={listing.title} className="absolute inset-0 z-1" />

      <div className="relative aspect-4/3 overflow-hidden bg-[#F5F0E8]">
        {src ? (
          <Image
            src={src}
            alt={listing.title}
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-[#b5b0a2]">
            <ImageOff className="size-8" aria-hidden />
          </span>
        )}

        <span className="absolute bottom-3 inset-e-3 z-10 inline-flex items-center gap-1 rounded-full bg-background/75 px-2 py-0.5 text-[10px] font-semibold text-card-foreground backdrop-blur-sm">
          <Eye className="size-3" aria-hidden />
          {listing.counts.views}
        </span>

        {held && (
          <div className="absolute inset-0 z-5 flex items-center justify-center bg-background/45">
            <span className="rounded-full bg-card-foreground px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-foreground">
              {listing.status_label}
            </span>
          </div>
        )}

        <SaveButton label={t("save")} listingId={String(listing.id)} />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          {listing.category_name}
        </p>
        <h3
          className={cn(
            font,
            "mt-1 line-clamp-2 text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-[#1B6B4A]",
          )}
        >
          {listing.title}
        </h3>

        {specs.length > 0 && (
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {specs.map((spec) => (
              <li
                key={spec}
                className="rounded-md bg-[rgba(27,107,74,0.07)] px-2 py-0.5 text-[10px] font-semibold text-[#1B6B4A]"
              >
                {spec}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-3">
          <p className={cn(font, "text-xl font-bold text-foreground")} dir="ltr">
            {listing.price.formatted}
          </p>
          {listing.badge_label && (
            <span
              className={cn(
                "mt-1 inline-flex items-center gap-1 text-[10px] font-bold tracking-wide",
                badge?.className ?? "text-muted-foreground",
              )}
            >
              {badge && <badge.icon className="size-3" aria-hidden />}
              {listing.badge_label}
            </span>
          )}
        </div>

        <div className="mt-auto flex flex-col gap-1.5 border-t border-[rgba(27,107,74,0.07)] pt-3 text-[11px]">
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="truncate font-semibold text-foreground">{listing.seller.name}</span>
            <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#1B6B4A]">
              <BadgeCheck className="size-3" aria-hidden />
              <span className="sr-only sm:not-sr-only">
                {listing.seller.type === "store" ? t("verifiedMerchant") : t("verifiedIndividual")}
              </span>
            </span>
          </span>
          {listing.city && (
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <MapPin className="size-3" aria-hidden />
              {listing.city.name}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
