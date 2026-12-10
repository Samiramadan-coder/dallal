import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Zap } from "lucide-react";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import type { Listing, PriceBreakdown } from "@/types/listing";

const ROWS = ["gold_value", "making", "stones", "vat"] as const satisfies readonly (keyof PriceBreakdown)[];

// The price as the API worked it out. A live price follows the metal price,
// so it says when it was last updated and how it's made up
export default async function PriceBox({ listing }: { listing: Listing }) {
  const [t, format, locale] = await Promise.all([
    getTranslations("ListingPage.price"),
    getFormatter(),
    getLocale(),
  ]);
  const live = listing.pricing_mode === "live";
  const breakdown = live ? listing.price_breakdown : null;

  return (
    <div className="rounded-2xl border border-[#efe8db] bg-[#fbf8f1] p-5">
      <p className={cn(headingFont(locale), "text-3xl font-bold text-[#0F4A31]")} dir="ltr">
        {listing.price.formatted}
      </p>
      {listing.badge_label && (
        <p className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-[#1B6B4A]">
          {live && <Zap className="size-4" aria-hidden />}
          {listing.badge_label}
        </p>
      )}
      {live && listing.price_updated_at && (
        <p className="mt-1 text-xs text-muted-foreground">
          {t("updated", {
            time: format.dateTime(new Date(listing.price_updated_at), { dateStyle: "medium", timeStyle: "short" }),
          })}
        </p>
      )}

      {breakdown && (
        <dl className="mt-4 grid grid-cols-2 gap-y-1.5 border-t border-[#efe8db] pt-4 text-sm">
          {ROWS.filter((key) => breakdown[key]?.amount).map((key) => (
            <div key={key} className="contents">
              <dt className="text-[#4A4840]">{t(`breakdown.${key}`)}</dt>
              <dd className="text-end font-semibold" dir="ltr">
                {breakdown[key].formatted}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
