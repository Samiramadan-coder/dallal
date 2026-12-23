"use client";

import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";

import { fieldsOfStep, type ListingStep } from "@/lib/listing-form/fields";
import { validateFields, validatePrice, type FormIssue } from "@/lib/listing-form/validate";
import type { ListingFormValues } from "@/lib/listing-form/values";
import type { CatalogCategory, CatalogField } from "@/types/catalog";
import type { Listing, ListingMode } from "@/types/listing";

// Prayer beads can go over the price cap with a certificate, which needs a
// saved draft first: a new or draft listing is left to the API (at publish).
// A published one without a certificate keeps the cap, on edit too
function isCapLifted(category: CatalogCategory, listing: Listing | null) {
  if (!category.material_status) return false;
  return !listing || !!listing.has_material_certificate || ["draft", "rejected"].includes(listing.status);
}

// Checks one step before moving on: puts each problem on its field and
// focuses the first. The photos step's problem is returned instead (it has
// no field)
export function useStepCheck({
  form,
  mode,
  category,
  fields,
  listing,
}: {
  form: UseFormReturn<ListingFormValues>;
  mode: ListingMode;
  category: CatalogCategory | null;
  fields: CatalogField[];
  listing: Listing | null;
}) {
  const t = useTranslations("ListingForm.errors");

  function issuesOf(step: ListingStep, values: ListingFormValues): FormIssue[] {
    switch (step) {
      case "category":
        if (!category) return [{ name: "category", message: t("category") }];
        return category.types.length && !values.type ? [{ name: "type", message: t("type") }] : [];
      case "details":
        return validateFields(t, fieldsOfStep(fields, "details"), values, fields);
      case "price":
        return category
          ? [
              ...validatePrice(t, category, values, mode, isCapLifted(category, listing), fields),
              ...validateFields(t, fieldsOfStep(fields, "price"), values, fields),
            ]
          : [];
      default:
        return [];
    }
  }

  // true when the step is fine
  return function check(step: ListingStep): { ok: boolean; photosError?: string } {
    if (step === "photos") {
      const hasPhoto = listing?.media.some((media) => media.kind === "photo");
      return hasPhoto ? { ok: true } : { ok: false, photosError: t("photo") };
    }

    const issues = issuesOf(step, form.getValues());
    for (const { name, message } of issues) {
      form.setError(name as keyof ListingFormValues, { message });
    }
    if (issues.length) form.setFocus(issues[0].name as keyof ListingFormValues);
    return { ok: issues.length === 0 };
  }
}
