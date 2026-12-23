"use client";

import Image from "@/components/reusable/app-image";
import { ImageOff } from "lucide-react";
import { useFormatter, useLocale, useNow, useTranslations } from "next-intl";

import { headingFont } from "@/constants/marketplace";
import { Link } from "@/i18n/navigation";
import { mediaUrl } from "@/lib/listing-media";
import { cn } from "@/lib/utils";
import Price from "@/components/reusable/price";
import type { SavedListing } from "@/types/saved";

import RemoveSavedButton from "./remove-saved-button";

// A saved listing, with how its price moved since it was saved
export default function SavedCard({ listing }: { listing: SavedListing }) {
  const t = useTranslations("Account.pages.saved");
  const format = useFormatter();
  const now = useNow();
  const font = headingFont(useLocale());
  const image = mediaUrl(listing.cover?.thumb_url ?? listing.cover?.url);
  const change = listing.price_change;
  const moved = change && change.direction !== "same" ? change : null;
  const down = moved?.direction === "down";
  // A paused or removed listing has no page; a sold one does
  const href =
    listing.available || listing.status === "sold"
      ? `/listing/${listing.id}`
      : null;

  const photo = (
    <>
      {image ? (
        <Image
          src={image}
          alt={listing.title}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      ) : (
        <ImageOff
          aria-hidden
          className="absolute inset-0 m-auto size-8 text-[#8A8678]"
        />
      )}
      {moved && (
        <span
          className={cn(
            "absolute inset-s-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold text-white",
            down ? "bg-[#15803D]" : "bg-[#C0453B]",
          )}
        >
          {t(down ? "priceDown" : "priceUp", {
            percent: Math.abs(moved.percent),
          })}
        </span>
      )}
      {!listing.available && (
        <span className="absolute inset-0 flex items-center justify-center bg-white/55">
          <span className="rounded-full bg-[#071E14] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C9A445]">
            {t("unavailable")}
          </span>
        </span>
      )}
    </>
  );

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white shadow-[0_2px_12px_rgba(27,107,74,0.04)]">
      {href ? (
        <Link
          href={href}
          tabIndex={-1}
          className="relative block aspect-4/3 bg-[#F5F0E8]"
        >
          {photo}
        </Link>
      ) : (
        <div className="relative aspect-4/3 bg-[#F5F0E8]">{photo}</div>
      )}

      <div className="flex flex-1 flex-col p-4">
        {href ? (
          <Link
            href={href}
            className="line-clamp-2 text-sm font-semibold leading-snug text-[#1A1A14] hover:text-[#1B6B4A]"
          >
            {listing.title}
          </Link>
        ) : (
          <p className="line-clamp-2 text-sm font-semibold leading-snug text-[#1A1A14]">
            {listing.title}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <Price
            value={listing.price.amount}
            currency={listing.price.currency}
            className={cn(font, "text-lg font-bold text-[#1A1A14]")}
            approx
            approxClassName="w-full text-xs text-[#8A8678]"
          />
          {moved && listing.price_at_save && (
            <Price
              value={listing.price_at_save.amount}
              currency={listing.price_at_save.currency}
              className="text-xs text-[#8A8678] line-through"
            />
          )}
        </div>
        <p className="mt-1 text-xs text-[#8A8678]">
          {t("savedAgo", {
            time: format.relativeTime(new Date(listing.saved_at), now),
          })}
        </p>

        <div className="mt-auto pt-3">
          <div className="flex items-center justify-end gap-2 border-t border-[rgba(27,107,74,0.08)] pt-3">
            <RemoveSavedButton listingId={listing.id} title={listing.title} />
          </div>
        </div>
      </div>
    </li>
  );
}
