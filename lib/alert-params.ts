// An alert keeps the search as GET /v1/listings/search takes it: nested
// filters and base units. These turn the flat API query into that body, and an
// alert's params back into a browse URL

import type { QueryParams } from "@/lib/api/client";
import { TYPE_PARAM, maxParam, minParam } from "@/lib/catalog";
import type { Alert, AlertParams } from "@/types/saved";

// Not part of a search: paging, order and the visitor's location
const NOT_SAVED = new Set(["page", "sort", "lat", "lng"]);

// filters[karat] or filters[gross_weight][min]
const FILTER_KEY = /^filters\[([^\]]+)\](?:\[(min|max)\])?$/;

export function toAlertBody(query: QueryParams): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  const filters: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(query)) {
    const match = FILTER_KEY.exec(key);
    if (!match) {
      if (!NOT_SAVED.has(key)) body[key] = value;
      continue;
    }

    const [, field, bound] = match;
    if (bound) {
      filters[field] = { ...(filters[field] as object), [bound]: value };
    } else {
      filters[field] = value;
    }
  }

  if (Object.keys(filters).length) body.filters = filters;
  return body;
}

const PASSED = [
  "q",
  "category",
  "city_id",
  "price_min",
  "price_max",
  "store_id",
  "seller_type",
] as const;

// Path + query of /browse showing what the alert matches. Weights stay in the
// base unit, which is the URL's default
export function alertToBrowseHref({ params }: Pick<Alert, "params">): string {
  const search = new URLSearchParams();

  for (const key of PASSED) {
    const value: AlertParams[(typeof PASSED)[number]] = params[key];
    if (value !== null && value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  }
  if (params.type) search.set(TYPE_PARAM, params.type);
  // Saved as 1, which the URL writes as true
  if (Number(params.delivery) === 1) search.set("delivery", "true");

  for (const [field, value] of Object.entries(params.filters ?? {})) {
    if (Array.isArray(value)) {
      search.set(field, value.join(","));
    } else if (typeof value === "object") {
      if (value.min !== undefined) search.set(minParam(field), String(value.min));
      if (value.max !== undefined) search.set(maxParam(field), String(value.max));
    } else {
      // Yes/no filters are saved as 1, which the URL writes as true
      const isFlag = field === "negotiable" || value === 1;
      search.set(field, isFlag ? "true" : String(value));
    }
  }

  const query = search.toString();
  return query ? `/browse?${query}` : "/browse";
}
