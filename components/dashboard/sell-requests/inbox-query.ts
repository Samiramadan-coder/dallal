// The inbox's URL params, checked before they go to the API, and the filter
// options from the catalog. Server only (the page)

import type { InboxQuery } from "@/lib/api/store-sell-requests";
import { SELL_CATEGORIES } from "@/lib/sell-form/fields";
import type { Catalog } from "@/types/catalog";
import type { InboxCategory } from "./inbox-filters";

export type InboxParams = Partial<Record<"page" | "category" | "karat" | "weight_min" | "weight_max", string>>;

const positive = (value: string | undefined) => {
  const n = Number(value);
  return value && Number.isFinite(n) && n > 0 ? n : undefined;
};

export function inboxQuery(params: InboxParams): InboxQuery {
  const page = Number(params.page);
  return {
    page: Number.isInteger(page) && page > 1 ? page : undefined,
    category: params.category && SELL_CATEGORIES.has(params.category) ? params.category : undefined,
    karat: params.karat?.trim() || undefined,
    weight_min: positive(params.weight_min),
    weight_max: positive(params.weight_max),
  };
}

// Any filter set (the page doesn't count)
export const isFiltered = (query: InboxQuery) =>
  [query.category, query.karat, query.weight_min, query.weight_max].some((value) => value !== undefined);

// The categories stores buy, with their karat options
export function inboxCategories(catalog: Catalog): InboxCategory[] {
  return catalog.categories
    .filter((category) => SELL_CATEGORIES.has(category.key))
    .map((category) => ({
      key: category.key,
      name: category.name,
      karats: category.fields.find((field) => field.key === "karat")?.options ?? [],
    }));
}
