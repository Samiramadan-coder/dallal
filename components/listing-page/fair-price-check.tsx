import { getTranslations } from "next-intl/server";
import { Scale } from "lucide-react";

import { cn } from "@/lib/utils";
import { getFairPriceCheck } from "@/lib/api/fair-price";
import type { Listing } from "@/types/listing";

// A fixed price is the seller's own: this says how it compares with the fair
// price (the gold value plus the usual making charge), so buyers can judge it.
// A live price follows the gold price, so it has nothing to compare
export function hasFairPriceCheck(listing: Listing): boolean {
  return listing.pricing_mode === "fixed" && Boolean(listing.karat) && Boolean(listing.weight_g);
}

export default async function FairPriceCheck({ listing }: { listing: Listing }) {
  if (!hasFairPriceCheck(listing)) return null;
  const [t, check] = await Promise.all([
    getTranslations("ListingPage.fairPrice"),
    getFairPriceCheck(listing.id),
  ]);
  if (!check) return null;

  const pct = check.difference_pct;
  // Within 1% either way reads as the fair price itself
  const tone = Math.abs(pct) < 1 ? "fair" : pct < 0 ? "below" : "above";

  const rows = [
    { label: t("goldValue"), value: check.gold_value.formatted },
    {
      label: t(check.making_source === "default" ? "makingDefault" : "makingAverage"),
      value: t("perGram", { price: check.average_making_per_gram.formatted }),
    },
    { label: t("fairPrice"), value: check.fair_price.formatted, strong: true },
  ];

  return (
    <section
      aria-labelledby="fair-price-title"
      className="rounded-2xl border border-[#E8E1D0] bg-white p-5 shadow-sm"
    >
      <h2 id="fair-price-title" className="flex items-center gap-2 text-sm font-bold">
        <Scale className="size-4 text-[#1B6B4A]" aria-hidden />
        {t("title")}
      </h2>

      <p
        className={cn(
          "mt-3 rounded-lg px-3 py-2 text-sm font-semibold",
          tone === "above" ? "bg-[#FDF3E6] text-[#B45309]" : "bg-[#E9F5EE] text-[#1B6B4A]",
        )}
      >
        {check.badge_label ??
          t(tone, { pct: Math.abs(pct).toFixed(1), amount: check.difference.formatted.replace("-", "") })}
      </p>

      <dl className="mt-3 space-y-1.5 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-3">
            <dt className="text-[#4A4840]">{row.label}</dt>
            <dd className={cn("tabular-nums", row.strong && "font-bold")} dir="ltr">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-[#8A8678]">{t("hint")}</p>
    </section>
  );
}
