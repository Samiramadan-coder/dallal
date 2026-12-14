// The multipart body of POST /v1/sell-requests

import { toFormData } from "@/lib/api/form-data";
import { toDraftInput, toNumber } from "@/lib/listing-form/values";
import type { CatalogField } from "@/types/catalog";
import type { SellFormValues } from "./fields";

export function toSellFormData(
  values: SellFormValues,
  fields: CatalogField[],
  photos: File[],
  acceptNoMerchants = false,
): FormData {
  // Leaves out the hidden (show_if) and empty fields
  const { attributes } = toDraftInput(values, fields, "live");

  return toFormData({
    category: values.category,
    type: values.type || undefined,
    city_id: values.city,
    fields: attributes,
    photos,
    note: values.note.trim() || undefined,
    expected_price: values.expected_price.trim() ? toNumber(values.expected_price) : undefined,
    accept_no_merchants: acceptNoMerchants || undefined,
  });
}
