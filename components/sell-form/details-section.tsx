"use client";

import { useTranslations } from "next-intl";
import { useFormContext, useWatch } from "react-hook-form";

import CatalogField from "@/components/listing-form/catalog-field";
import { isVisible } from "@/lib/listing-form/fields";
import type { SellFormValues } from "@/lib/sell-form/fields";
import { cn } from "@/lib/utils";
import type { CatalogField as Field } from "@/types/catalog";
import type { City } from "@/types/global";
import EstimateNote from "./estimate-note";
import FormSection from "./form-section";

// The category's catalog fields; those with show_if appear once it holds
export default function DetailsSection({ fields, cities }: { fields: Field[]; cities: City[] }) {
  const t = useTranslations("Sell.form.details");
  const { control } = useFormContext<SellFormValues>();
  const values = useWatch({ control }) as SellFormValues;

  return (
    <FormSection title={t("title")} description={t("description")}>
      <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
        {fields
          .filter((field) => isVisible(field, values))
          .map((field) => (
            <div
              key={field.key}
              className={cn(
                field.type === "multiselect" && "sm:col-span-2",
                field.type === "bool" && "sm:self-end",
              )}
            >
              <CatalogField field={field} cities={cities} />
            </div>
          ))}
      </div>
      <EstimateNote fields={fields} values={values} />
    </FormSection>
  );
}
