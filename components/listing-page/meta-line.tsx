import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Clock, MapPin } from "lucide-react";

import type { Listing } from "@/types/listing";

// Where it is, when it was posted and its number
export default async function MetaLine({ listing }: { listing: Listing }) {
  const [t, format, locale] = await Promise.all([
    getTranslations("ListingPage.meta"),
    getFormatter(),
    getLocale(),
  ]);
  // "UAE" rather than the full name
  const country =
    listing.country === "AE" ? t("uae") : new Intl.DisplayNames(locale, { type: "region" }).of(listing.country);
  const place = [listing.city?.name, country].filter(Boolean).join(locale === "ar" ? "، " : ", ");

  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#8A8678]">
      {place && (
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3.5" aria-hidden />
          {place}
        </span>
      )}
      {listing.published_at && (
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3.5" aria-hidden />
          {t("published", { time: format.relativeTime(new Date(listing.published_at), new Date()) })}
        </span>
      )}
      <span className="font-semibold uppercase tracking-wider text-[#B8902F]">
        {t("number", { id: String(listing.id) })}
      </span>
    </p>
  );
}
