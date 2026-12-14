"use client";

import { useTranslations } from "next-intl";
import { useController, useFormContext } from "react-hook-form";

import { LabeledField, fieldA11yProps } from "@/components/form/input";
import { labelClass } from "@/components/account/profile/styles";
import { SelectInput } from "@/components/listing-form/choice-inputs";
import type { SellFormValues } from "@/lib/sell-form/fields";
import type { CatalogCategory } from "@/types/catalog";
import FormSection from "./form-section";

// The category's sub-type (ring, necklace…); only for categories that have any
export default function TypeSection({ category }: { category: CatalogCategory }) {
  const t = useTranslations("Sell.form.type");
  const { control } = useFormContext<SellFormValues>();
  const { field, fieldState } = useController({ control, name: "type" });
  // The catalog's category keys are the message keys
  const title = t.has(category.key) ? t(category.key) : t("title");

  return (
    <FormSection title={title}>
      <LabeledField
        id="sell-type"
        label={title}
        required
        error={fieldState.error}
        labelClassName={labelClass}
      >
        <SelectInput
          a11y={fieldA11yProps("sell-type", fieldState.error)}
          name="type"
          value={field.value}
          options={category.types.map((type) => ({ value: type.key, label: type.name }))}
          placeholder={t("choose")}
          onChange={field.onChange}
          onBlur={field.onBlur}
        />
      </LabeledField>
    </FormSection>
  );
}
