"use client";

import { useLocale, useTranslations } from "next-intl";

import { currencyLabel } from "@/lib/currency";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { fieldA11yProps, LabeledField } from "@/components/form/input";
import { controlClass, labelClass } from "@/components/account/profile/styles";
import { canSwitchPricing, fieldsOfStep, isVisible, pricingModeOf } from "@/lib/listing-form/fields";
import CatalogField from "./catalog-field";
import { useListingForm, useListingValues, useListingWizard } from "./context";
import LivePricePreview from "./live-price-preview";
import PricingSwitch from "./pricing-switch";
import SilverPricePreview from "./silver-price-preview";
import { StepHeading } from "./step-header";
import { hintClass, noticeClass } from "./styles";

// Step 3. Live categories follow the metal price: the seller only sets the
// making charge or premium. Fixed categories take a price and an optional
// lowest price to accept offers from
export default function PriceStep() {
  const t = useTranslations("ListingForm.price");
  const locale = useLocale();
  const { mode, category, fields, cities, currency, hasMakingDefault } = useListingWizard();
  // The listing country's, which can differ from the one being browsed
  const inCurrency = (label: string) => (currency ? `${label} (${currencyLabel(currency, locale)})` : label);
  const values = useListingValues();
  const {
    register,
    clearErrors,
    formState: { errors },
  } = useListingForm();
  if (!category) return null;

  const live = pricingModeOf(category, values, mode) === "live";
  const silver = canSwitchPricing(category, mode);
  const cap = mode === "personal" ? category.market_rule?.max_price_individual : null;
  const shown = fieldsOfStep(fields, "price").filter((field) => isVisible(field, values));

  const money = (name: "price" | "min_price", label: string, hint: string, required: boolean) => (
    <LabeledField id={`listing-${name}`} label={label} required={required} error={errors[name]} labelClassName={labelClass}>
      <Input
        {...register(name, { onChange: () => clearErrors(name) })}
        {...fieldA11yProps(`listing-${name}`, errors[name])}
        inputMode="decimal"
        dir="ltr"
        className={cn(controlClass, "rtl:text-end")}
      />
      <p className={hintClass}>{hint}</p>
    </LabeledField>
  );

  return (
    <>
      <StepHeading title={t("title")} description={live ? t(silver ? "silverLiveDescription" : "liveDescription") : t("fixedDescription")} />

      {silver && <PricingSwitch error={errors.pricing_mode?.message} />}

      {live && !silver && hasMakingDefault && <p className={cn(noticeClass, "mb-6")}>{t("makingDefault")}</p>}

      <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
        {!live && money("price", inCurrency(t("price")), cap ? t(category.material_status ? "capCertificate" : "cap", { max: cap.formatted }) : t("priceHint"), true)}
        {(!live || silver) && money("min_price", inCurrency(t("minPrice")), t("minPriceHint"), false)}
        {shown.map((field) => (
          <div key={field.key} className={cn(field.type === "bool" && "sm:col-span-2")}>
            <CatalogField field={field} cities={cities} />
          </div>
        ))}
      </div>

      {live && (silver ? <SilverPricePreview /> : <LivePricePreview />)}
    </>
  );
}
