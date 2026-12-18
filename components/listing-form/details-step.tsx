"use client";

import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { fieldsOfStep, isVisible, LONG_TEXT } from "@/lib/listing-form/fields";
import type { CatalogField as Field } from "@/types/catalog";
import BannedWordWarning from "./banned-word-warning";
import CatalogField from "./catalog-field";
import { useListingValues, useListingWizard } from "./context";
import { StepHeading } from "./step-header";
import { noticeClass } from "./styles";

// Wide fields take the whole row: long text, chips
function isWide(field: Field): boolean {
  const max = field.validation?.max_length;
  return (
    field.type === "multiselect" ||
    (field.type === "text" && typeof max === "number" && max > LONG_TEXT)
  );
}

// Step 2: the common fields and the category's, as the catalog describes
// them. Fields with show_if appear once their condition holds
export default function DetailsStep() {
  const t = useTranslations("ListingForm.details");
  const { category, fields, cities } = useListingWizard();
  const values = useListingValues();
  const shown = fieldsOfStep(fields, "details").filter((field) => isVisible(field, values));

  return (
    <>
      <StepHeading
        title={t("title")}
        description={t("description", { category: category?.name ?? "" })}
      />
      {(category?.always_review || category?.market_rule?.requires_review) && (
        <p className={cn(noticeClass, "mb-6")}>{t("reviewed")}</p>
      )}
      <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
        {shown.map((field) => (
          // A switch has no label above it: sit it at the row's bottom so it
          // lines up with the inputs beside it, not their labels
          <div
            key={field.key}
            className={cn(isWide(field) && "sm:col-span-2", field.type === "bool" && "sm:self-end")}
          >
            <CatalogField field={field} cities={cities} />
          </div>
        ))}
      </div>
      <BannedWordWarning className="mt-6" />
    </>
  );
}
