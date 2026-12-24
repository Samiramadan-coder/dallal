import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { MapPin, Radio } from "lucide-react";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import { unitCounts } from "@/lib/listing-units";
import type { Listing } from "@/types/listing";

import ApproxPrice from "./approx-price";
import PriceBreakdownDetails from "./price-breakdown";

// The price as the API worked it out. A live price follows the metal price,
// so it says when it was last updated, and opens to show how it's made up
export default async function PriceBox({ listing }: { listing: Listing }) {
  const [t, format, locale] = await Promise.all([
    getTranslations("ListingPage.price"),
    getFormatter(),
    getLocale(),
  ]);
  const live = listing.pricing_mode === "live";
  const breakdown = live ? listing.price_breakdown : null;
  // A live price is worked out from the latest metal price, so the time is
  // that price's update, not when the seller last set the listing (DH-170)
  const updated = breakdown?.updated_at ?? listing.price_updated_at;
  const notes = [
    listing.attributes.negotiable === true && t("negotiable"),
    Boolean(breakdown?.vat?.amount) && t("includesVat"),
  ].filter(Boolean);
  // Several pieces: how many can still be reserved (DH-164)
  const units = unitCounts(listing);

  return (
    <div className="rounded-2xl border border-[#E8E1D0] bg-white p-5 shadow-sm">
      {live && (
        <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1B6B4A]">
          <Radio className="size-3.5" aria-hidden />
          {t("live")}
        </p>
      )}
      <p className={cn(headingFont(locale), "text-4xl font-bold leading-tight rtl:text-right")} dir="ltr">
        {listing.price.formatted}
      </p>
      {listing.abroad ? (
        // In another country than the one browsed: where, and about what it
        // comes to in the visitor's currency (the API's, by the gold prices)
        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-[#8A8678]">
          <span className="inline-flex items-center gap-1 font-semibold text-[#1B6B4A]">
            <MapPin className="size-3.5" aria-hidden />
            {listing.abroad.label}
          </span>
          {listing.abroad.approx_price && (
            <span dir="ltr">≈ {listing.abroad.approx_price.formatted}</span>
          )}
        </p>
      ) : (
        <ApproxPrice price={listing.price} />
      )}
      {units && (
        <p className="mt-2 text-sm font-semibold text-[#1B6B4A]">
          {units.available > 0 ? t("available", units) : t("allReserved")}
        </p>
      )}
      {live && updated && (
        <p className="mt-1.5 text-xs leading-relaxed text-[#4A4840]">
          {t("updated", {
            time: format.dateTime(new Date(updated), { dateStyle: "medium", timeStyle: "short" }),
          })}
        </p>
      )}
      {notes.length > 0 && <p className="mt-3 text-xs text-[#8A8678]">{notes.join(" · ")}</p>}

      {breakdown && <PriceBreakdownDetails listing={listing} breakdown={breakdown} />}
    </div>
  );
}
