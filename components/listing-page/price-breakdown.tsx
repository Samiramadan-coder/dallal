import { getFormatter, getTranslations } from "next-intl/server";
import { ChevronDown } from "lucide-react";

import type { Listing, PriceBreakdown } from "@/types/listing";

const ROWS = ["gold_value", "metal_value", "premium", "making", "stones", "vat"] as const;

// "How is this price calculated?": each part of a live price and what it's
// based on
export default async function PriceBreakdownDetails({
  listing,
  breakdown,
}: {
  listing: Listing;
  breakdown: PriceBreakdown;
}) {
  const [t, format] = await Promise.all([getTranslations("ListingPage.price"), getFormatter()]);
  const money = (value: number) =>
    format.number(value, { style: "currency", currency: listing.price.currency, maximumFractionDigits: 2 });
  const { making_charge_type: type, making_charge_value: value } = listing.attributes;

  const notes: Partial<Record<(typeof ROWS)[number], string>> = {
    // Worked back from the rounded value, hence "about"
    gold_value:
      listing.weight_g && breakdown.gold_value
        ? t("goldNote", { weight: listing.weight_g, price: money(breakdown.gold_value.amount / listing.weight_g) })
        : undefined,
    metal_value:
      listing.weight_g && breakdown.metal_value
        ? t("silverNote", { weight: listing.weight_g, price: money(breakdown.metal_value.amount / listing.weight_g) })
        : undefined,
    making:
      typeof value !== "number"
        ? undefined
        : type === "percent"
          ? t("makingPercent", { percent: value })
          : type === "per_gram"
            ? t("makingPerGram", { price: money(value) })
            : undefined,
    vat: listing.seller.type === "store" ? t("vatNote") : undefined,
  };

  return (
    <details className="group mt-4 border-t border-[#EFE9D8] pt-3">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
        {t("howCalculated")}
        <ChevronDown className="size-4 text-[#8A8678] group-open:rotate-180" aria-hidden />
      </summary>
      <dl className="mt-3 flex flex-col gap-2.5 text-sm">
        {ROWS.map((key) => [key, breakdown[key]] as const)
          .filter(([, row]) => row?.amount)
          .map(([key, row]) => (
          <div key={key} className="flex items-start justify-between gap-4">
            <dt className="min-w-0">
              {t(`breakdown.${key}`, {
                purity: String(listing.attributes.purity ?? ""),
                // Bullion says its metal; silverware doesn't
                metal: String(listing.attributes.metal ?? "silver"),
              })}
              {notes[key] && <span className="block text-xs text-[#8A8678]">{notes[key]}</span>}
            </dt>
            <dd className="shrink-0 font-medium" dir="ltr">
              {row?.formatted}
            </dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 border-t border-[#EFE9D8] pt-3 font-bold">
          <dt>{t("breakdown.total")}</dt>
          <dd dir="ltr">{breakdown.total.formatted}</dd>
        </div>
      </dl>
    </details>
  );
}
