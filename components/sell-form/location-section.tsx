"use client";

import { useTranslations } from "next-intl";
import { useController, useFormContext, useWatch } from "react-hook-form";

import { LabeledField, fieldA11yProps } from "@/components/form/input";
import { controlClass, labelClass } from "@/components/account/profile/styles";
import { SelectInput } from "@/components/listing-form/choice-inputs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { SellFormValues } from "@/lib/sell-form/fields";
import type { City } from "@/types/global";
import CoverageNote from "./coverage-note";
import FormSection from "./form-section";

// The city whose stores see the request, and the optional price and note
export default function LocationSection({
  cities,
  currency,
  category,
}: {
  cities: City[];
  currency: string;
  category: string;
}) {
  const t = useTranslations("Sell.form.location");
  const { control, register, formState } = useFormContext<SellFormValues>();
  const { field, fieldState } = useController({ control, name: "city" });
  const cityId = useWatch({ control, name: "city" });
  const city = cities.find((item) => String(item.id) === cityId);
  const { errors } = formState;

  return (
    <FormSection title={t("title")} description={t("description")}>
      <div className="flex flex-col gap-5">
        <LabeledField id="sell-city" label={t("city")} required error={fieldState.error} labelClassName={labelClass}>
          <SelectInput
            a11y={fieldA11yProps("sell-city", fieldState.error)}
            name="city"
            value={field.value}
            options={cities.map((item) => ({ value: String(item.id), label: item.name }))}
            placeholder={t("choose")}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        </LabeledField>

        <LabeledField
          id="sell-price"
          label={t("price", { currency })}
          error={errors.expected_price}
          labelClassName={labelClass}
        >
          <Input
            {...fieldA11yProps("sell-price", errors.expected_price)}
            {...register("expected_price")}
            inputMode="decimal"
            dir="ltr"
            className={cn(controlClass, "rtl:text-end")}
          />
        </LabeledField>

        <LabeledField id="sell-note" label={t("note")} error={errors.note} labelClassName={labelClass}>
          <Textarea
            {...fieldA11yProps("sell-note", errors.note)}
            {...register("note")}
            rows={3}
            maxLength={500}
            className={cn(controlClass, "h-auto py-3")}
          />
        </LabeledField>

        {city && <CoverageNote city={city} category={category} />}
      </div>
    </FormSection>
  );
}
