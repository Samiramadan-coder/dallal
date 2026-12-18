// Turns the browse page's flat URL params (?karat=18,21&gross_weight_min=2)
// into what GET /v1/listings/search expects (filters[karat][]=18…). Only
// filters the catalog knows are sent: the API answers 422 to any other

import type { QueryParams } from "@/lib/api/client";
import { getCategoryFilterFields, sellerTypes } from "@/lib/browse-params";
import { TYPE_PARAM, maxParam, minParam, unitParam } from "@/lib/catalog";
import type { Coordinates } from "@/lib/location-cookie";
import type { CatalogCategory, CatalogField } from "@/types/catalog";

// URL params the API takes under the same name
const PASSED = [
  "q",
  "category",
  "city_id",
  "store_id",
  "page",
] as const;

const list = (value: string) => value.split(",").filter(Boolean);

export function toSearchApiQuery({
  params,
  category,
  commonFields,
  location,
}: {
  params: Record<string, string>;
  // The URL's category; null = all
  category: CatalogCategory | null;
  commonFields: CatalogField[];
  location: Coordinates | null;
}): QueryParams {
  const query: QueryParams = {};

  for (const key of PASSED) {
    if (params[key]) query[key] = params[key];
  }
  // The API answers 422 to anything else in these
  for (const key of ["price_min", "price_max"] as const) {
    if (params[key] && Number.isFinite(Number(params[key]))) {
      query[key] = params[key];
    }
  }
  if ((sellerTypes as readonly string[]).includes(params.seller_type)) {
    query.seller_type = params.seller_type;
  }
  // It takes 1, not the URL's "true"
  if (params.delivery === "true") query.delivery = 1;
  // A category the catalog doesn't have would be rejected
  if (!category) delete query.category;

  if (location) {
    query.lat = location.lat;
    query.lng = location.lng;
  }
  // The URL says "nearest", the API "distance", which needs a location
  if (params.sort === "nearest") {
    if (location) query.sort = "distance";
  } else if (params.sort) {
    query.sort = params.sort;
  }

  // Filters only exist inside a category
  if (!category) return query;

  // The API takes one sub-type
  const type = list(params[TYPE_PARAM] ?? "")[0];
  if (type) query[TYPE_PARAM] = type;

  const common = new Set(
    commonFields.filter((f) => f.filterable).map((f) => f.key),
  );
  if (common.has("condition") && params.condition) {
    query["filters[condition]"] = list(params.condition);
  }
  if (common.has("negotiable") && params.negotiable === "true") {
    query["filters[negotiable]"] = 1;
  }

  for (const field of getCategoryFilterFields(category)) {
    const name = `filters[${field.key}]`;
    const value = params[field.key];

    switch (field.type) {
      case "select":
      case "multiselect":
        // The client writes arrays as name[]=a&name[]=b
        if (value) query[name] = list(value);
        break;
      case "bool":
        if (value === "true") query[name] = 1;
        break;
      case "text":
        if (value) query[name] = value;
        break;
      case "number":
      case "unit_number": {
        // The API wants the base unit (grams); the URL may use another
        const unit = field.units?.find(
          (u) => u.value === params[unitParam(field.key)],
        );
        const bounds = [
          ["min", params[minParam(field.key)]],
          ["max", params[maxParam(field.key)]],
        ] as const;

        for (const [bound, raw] of bounds) {
          const n = raw ? Number(raw) : NaN;
          if (!Number.isFinite(n)) continue;
          query[`${name}[${bound}]`] = +(n * (unit?.factor ?? 1)).toFixed(3);
        }
        break;
      }
    }
  }

  return query;
}
