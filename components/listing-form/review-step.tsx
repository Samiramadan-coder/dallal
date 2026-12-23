"use client";

import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { isCityField, isVisible } from "@/lib/listing-form/fields";
import { isEmptyValue, type FieldValue, type UnitInput } from "@/lib/listing-form/values";
import { mediaUrl } from "@/lib/listing-media";
import type { CatalogField } from "@/types/catalog";
import type { PriceBreakdown } from "@/types/listing";
import BannedWordWarning from "./banned-word-warning";
import { useListingValues, useListingWizard } from "./context";
import { StepHeading } from "./step-header";
import { hintClass, noticeClass } from "./styles";

const BREAKDOWN_ROWS = ["gold_value", "metal_value", "premium", "making", "stones", "vat"] as const satisfies readonly (keyof PriceBreakdown)[];

// Step 5: the saved listing as the API priced it, and what was filled in.
// Publishing is the wizard's button
export default function ReviewStep() {
  const t = useTranslations("ListingForm.review");
  const { category, fields, cities, listing } = useListingWizard();
  const values = useListingValues();
  const yes = t("yes");
  const no = t("no");
  if (!listing || !category) return null;

  function display(field: CatalogField, value: FieldValue): string {
    if (typeof value === "boolean") return value ? yes : no;
    if (Array.isArray(value)) {
      return value.map((v) => field.options?.find((o) => o.value === v)?.label ?? v).join(", ");
    }
    if (typeof value === "object") {
      const unit = field.units?.find((u) => u.value === (value as UnitInput).unit)?.label ?? value.unit;
      return `${value.value} ${unit}`;
    }
    if (isCityField(field)) return cities.find((c) => String(c.id) === value)?.name ?? value;
    return field.options?.find((o) => o.value === value)?.label ?? value;
  }

  const rows = fields.filter(
    (field) => isVisible(field, values) && !isEmptyValue(values.attributes[field.key]) && field.key !== "description",
  );
  const cover = listing.media.find((m) => m.kind === "photo");
  const reviewed = category.always_review || category.market_rule?.requires_review;
  const breakdown = listing.pricing_mode === "live" ? listing.price_breakdown : null;

  return (
    <>
      <StepHeading title={t("title")} description={t("description")} />

      <div className="flex flex-col gap-5 sm:flex-row">
        {cover && (
          // Served by the API host; next/image isn't configured for it
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={mediaUrl(cover.thumb_url ?? cover.url) ?? ""}
            alt=""
            className="aspect-square w-full rounded-xl object-cover sm:w-48"
          />
        )}
        <div className="min-w-0 flex-1">
          <p className={hintClass}>
            {listing.category_name}
            {listing.type && ` · ${category.types.find((type) => type.key === listing.type)?.name ?? listing.type}`}
          </p>
          <h3 className="mt-1 text-xl font-bold text-[#1A1A14]">{listing.title}</h3>
          <p className="mt-2 text-2xl font-bold text-[#0F4A31]" dir="ltr">
            {listing.price.formatted}
          </p>
          {listing.badge_label && <p className={cn(hintClass, "mt-1")}>{listing.badge_label}</p>}

          {breakdown && (
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              {BREAKDOWN_ROWS.map((key) => [key, breakdown[key]] as const)
                .filter(([, row]) => row?.amount)
                .map(([key, row]) => (
                <div key={key} className="contents">
                  <dt className="text-[#4A4840]">{t(`breakdown.${key}`, {
                    purity: String(values.attributes.purity ?? ""),
                    metal: String(values.attributes.metal ?? "silver"),
                  })}</dt>
                  <dd className="text-end font-semibold" dir="ltr">{row?.formatted}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-[#efe8db] pt-6 text-sm sm:grid-cols-2">
        {rows.map((field) => (
          <div key={field.key} className="flex justify-between gap-4">
            <dt className="text-[#8A8678]">{field.label}</dt>
            <dd className="text-end font-semibold text-[#1A1A14]">{display(field, values.attributes[field.key])}</dd>
          </div>
        ))}
      </dl>

      <BannedWordWarning className="mt-6" />
      <p className={cn(noticeClass, "mt-6")}>
        {reviewed ? t("willBeReviewed") : t("mayBeReviewed")}
      </p>
    </>
  );
}
