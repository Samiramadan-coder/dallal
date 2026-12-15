"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import type { FieldPath, UseFormReturn } from "react-hook-form";
import { toast } from "@/lib/toast";

import { useRouter } from "@/i18n/navigation";
import { validateFields, type FormIssue } from "@/lib/listing-form/validate";
import { toNumber } from "@/lib/listing-form/values";
import type { SellFormValues } from "@/lib/sell-form/fields";
import { toSellFormData } from "@/lib/sell-form/to-form-data";
import { sendSellRequest } from "@/lib/sell-request-actions";
import type { CatalogCategory, CatalogField } from "@/types/catalog";

// API field names → the form's
function formName(name: string): string {
  if (name.startsWith("fields.")) return `attributes.${name.split(".")[1]}`;
  if (name === "city_id") return "city";
  return name;
}

// Checks the form, sends it, and handles the API's answers
export function useSendRequest({
  form,
  category,
  fields,
  photos,
}: {
  form: UseFormReturn<SellFormValues>;
  category: CatalogCategory | null;
  fields: CatalogField[];
  photos: File[];
}) {
  const t = useTranslations("Sell.form");
  const tErrors = useTranslations("ListingForm.errors");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [photosError, setPhotosError] = useState<string | null>(null);
  const [error, setError] = useState<{ message: string; limit: boolean } | null>(null);
  // The API's "no store buys this in your city" message, to confirm
  const [noMerchants, setNoMerchants] = useState<string | null>(null);

  function check(values: SellFormValues): boolean {
    const issues: FormIssue[] = [];
    if (category?.types.length && !values.type) issues.push({ name: "type", message: tErrors("type") });
    issues.push(...validateFields(tErrors, fields, values));
    if (!values.city) issues.push({ name: "city", message: t("errors.city") });
    const price = values.expected_price.trim();
    if (price && !(toNumber(price) > 0)) issues.push({ name: "expected_price", message: tErrors("pricePositive") });

    for (const { name, message } of issues) {
      form.setError(name as FieldPath<SellFormValues>, { message });
    }
    setPhotosError(photos.length ? null : tErrors("photo"));
    if (issues.length) form.setFocus(issues[0].name as FieldPath<SellFormValues>);
    return issues.length === 0 && photos.length > 0;
  }

  function send(acceptNoMerchants = false) {
    form.clearErrors();
    setError(null);
    const values = form.getValues();
    if (!check(values)) return;

    startTransition(async () => {
      let result;
      try {
        result = await sendSellRequest(toSellFormData(values, fields, photos, acceptNoMerchants));
      } catch {
        // The upload itself failed (offline, or the body was refused)
        setError({ message: t("errors.upload"), limit: false });
        return;
      }

      if (result.ok) {
        if (result.data.message) toast.success(result.data.message);
        router.push(`/account/sell-requests/${result.data.request.id}`);
        return;
      }
      if (result.code === "no_merchants_in_city") {
        setNoMerchants(result.message);
        return;
      }
      setNoMerchants(null);
      for (const [name, message] of Object.entries(result.fieldErrors ?? {})) {
        if (name.startsWith("photos")) setPhotosError(message);
        else form.setError(formName(name) as FieldPath<SellFormValues>, { message });
      }
      setError({ message: result.message, limit: result.code === "sell_requests_limit" });
    });
  }

  return { send, pending, photosError, error, noMerchants, closeNoMerchants: () => setNoMerchants(null) };
}
