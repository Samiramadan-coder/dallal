"use client";

import { useLocale, useTranslations } from "next-intl";

import { silverEstimate } from "@/lib/listing-form/silver-estimate";
import { useListingValues, useListingWizard } from "./context";
import { hintClass } from "./styles";

// The price step's estimate for a store's live silverware. The review step
// shows the API's own price (with VAT, rounded) once the draft is saved
export default function SilverPricePreview() {
  const t = useTranslations("ListingForm.price.silver");
  const locale = useLocale();
  const { fields, silverRates } = useListingWizard();
  const estimate = silverEstimate(fields, useListingValues(), silverRates);

  const money = (amount: number, currency: string) =>
    new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);

  return (
    <section aria-live="polite" className="mt-6 rounded-xl border border-[#dbe7e1] bg-[#f4f8f6] p-4">
      <h3 className="mb-2 text-sm font-semibold text-[#4A4840]">{t("title")}</h3>
      {estimate ? (
        <>
          <p className="text-2xl font-bold text-[#0F4A31]" dir="ltr">
            {money(estimate.total, estimate.currency)}
          </p>
          <p className={hintClass}>
            {t("note", {
              purity: estimate.purity,
              weight: estimate.weight,
              price: money(estimate.total / estimate.weight, estimate.currency),
            })}
          </p>
        </>
      ) : (
        <p className={hintClass}>{silverRates ? t("missing") : t("unavailable")}</p>
      )}
    </section>
  );
}
