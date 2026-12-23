"use client";

import Image from "@/components/reusable/app-image";
import { ImageOff } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { headingFont } from "@/constants/marketplace";
import { Link } from "@/i18n/navigation";
import { mediaUrl } from "@/lib/listing-media";
import { cn } from "@/lib/utils";
import type { ListingCard as ListingCardData } from "@/types/search";

import Price from "../price";
import SaveButton from "../save-button";
import { PhotoBadges, PriceBadges } from "./badges";
import MaterialChip from "./material-chip";
import MetaRow from "./meta-row";
import Pulse from "@/components/motion/pulse";

export default function ListingCard({
  listing,
  layout = "grid",
  saved,
  onSavedChange,
  unavailableLabel,
}: {
  listing: ListingCardData;
  layout?: "grid" | "list";
  // Known to be saved (the saved list)
  saved?: boolean;
  onSavedChange?: () => void;
  // Greys the photo out: sold, paused or removed since it was saved
  unavailableLabel?: string;
}) {
  const locale = useLocale();
  const t = useTranslations("Listing");
  const font = headingFont(locale);
  const image = mediaUrl(listing.cover?.thumb_url ?? listing.cover?.url);
  const isList = layout === "list";

  const specs = [
    listing.karat && t("karat", { karat: listing.karat }),
    listing.weight_g && t("grams", { value: listing.weight_g }),
  ].filter(Boolean);

  return (
    <article
      className={cn(
        "group relative flex overflow-hidden rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white hover:border-[rgba(27,107,74,0.3)] hover:shadow-[0_12px_48px_rgba(27,107,74,0.14)]",
        isList ? "flex-col sm:flex-row" : "flex-col",
      )}
    >
      {/* A paused or removed listing has no page; a sold one does */}
      {(!unavailableLabel || listing.status === "sold") && (
        <Link
          href={`/listing/${listing.id}`}
          aria-label={listing.title}
          className="absolute inset-0 z-1"
        />
      )}

      <div
        className={cn(
          "relative overflow-hidden bg-[#F5F0E8]",
          isList
            ? "aspect-4/3 sm:aspect-auto sm:w-64 sm:shrink-0"
            : "aspect-4/3",
        )}
      >
        {image ? (
          <Image
            src={image}
            alt={listing.title}
            fill
            sizes={
              isList
                ? "(min-width: 640px) 256px, 100vw"
                : "(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
            }
            className="object-cover"
          />
        ) : (
          <ImageOff
            aria-hidden
            className="absolute inset-0 m-auto size-8 text-muted-foreground"
          />
        )}

        <PhotoBadges badges={listing.badges}>
          {listing.material_status_label && (
            <MaterialChip
              status={listing.material_status}
              label={listing.material_status_label}
              className="shadow-md"
            />
          )}
        </PhotoBadges>

        {(unavailableLabel || listing.status === "reserved") && (
          <div className="absolute inset-0 z-5 flex items-center justify-center bg-background/45">
            <span className="rounded-full bg-card-foreground px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-foreground">
              {unavailableLabel ?? t("reserved")}
            </span>
          </div>
        )}

        <SaveButton
          label={t("save")}
          listingId={String(listing.id)}
          initialSaved={saved}
          onChange={onSavedChange}
        />
      </div>

      <div className={cn("flex flex-1 flex-col", isList ? "p-5" : "p-4")}>
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          {listing.category_name}
        </p>
        <h3
          className={cn(
            font,
            "mt-1 line-clamp-2 font-semibold leading-snug text-foreground group-hover:text-[#1B6B4A]",
            isList ? "text-base" : "text-sm",
          )}
        >
          {listing.title}
        </h3>

        {specs.length > 0 && (
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {specs.map((spec) => (
              <li
                key={String(spec)}
                className="rounded-md bg-[rgba(27,107,74,0.07)] px-2 py-0.5 text-[10px] font-semibold text-[#1B6B4A]"
              >
                {spec}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-3">
          <p className={cn(font, "text-xl font-bold text-foreground")}>
            <Price
              value={listing.price.amount}
              currency={listing.price.currency}
              approx
            />
          </p>
          <PriceBadges badges={listing.badges} />
        </div>

        <MetaRow listing={listing} />
      </div>
    </article>
  );
}

export function ListingCardSkeleton() {
  return (
    <Pulse className="overflow-hidden rounded-2xl border border-[rgba(27,107,74,0.08)] bg-white">
      <div className="aspect-4/3 bg-[#F0EBE0]" />
      <div className="flex-1 space-y-3 p-4">
        <div className="h-3 w-1/3 rounded bg-[#F0EBE0]" />
        <div className="h-4 w-4/5 rounded bg-[#F0EBE0]" />
        <div className="h-3 w-1/2 rounded bg-[#F0EBE0]" />
        <div className="h-6 w-2/5 rounded bg-[#F0EBE0]" />
      </div>
    </Pulse>
  );
}
