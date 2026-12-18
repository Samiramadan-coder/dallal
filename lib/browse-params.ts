// The browse filters, as URL params. Read on the server to ask for the
// matching listings; written by the filters in the browser (the page then
// renders again on the server). Usable on both

import type { SingleParserBuilder } from "nuqs";
import {
  createLoader,
  parseAsArrayOf,
  parseAsBoolean,
  parseAsFloat,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs/server";

import {
  TYPE_PARAM,
  getFilterFields,
  getFilterParams,
  maxParam,
  minParam,
  unitParam,
} from "@/lib/catalog";
import type { CatalogCategory } from "@/types/catalog";

export const sortOptions = [
  "recommended",
  "price_asc",
  "price_desc",
  "newest",
  "nearest",
] as const;
export type SortOption = (typeof sortOptions)[number];

export const viewOptions = ["grid", "list", "map"] as const;
export type ViewOption = (typeof viewOptions)[number];

// The API's seller_type values
export const sellerTypes = ["store", "individual"] as const;

// Typing-driven params replace history entries instead of pushing new ones.
const typing = { history: "replace" } as const;
const click = { history: "push" } as const;

export const filtersParsers = {
  q: parseAsString.withDefault("").withOptions(typing),
  // Catalog category key, e.g. ?category=gold_jewellery
  category: parseAsString.withDefault("").withOptions(click),
  // Catalog common field `city_id`; ids from GET /v1/countries/{code}/cities
  city_id: parseAsInteger.withOptions(click),
  // Catalog condition values (new, like_new, good, fair)
  condition: parseAsArrayOf(parseAsString).withDefault([]).withOptions(click),
  negotiable: parseAsBoolean.withDefault(false).withOptions(click),
  // In the browse country's currency
  price_min: parseAsFloat.withOptions(typing),
  price_max: parseAsFloat.withOptions(typing),
  seller_type: parseAsStringLiteral(sellerTypes).withOptions(click),
  // Only sellers that deliver
  delivery: parseAsBoolean.withDefault(false).withOptions(click),
  // Only set by links, e.g. one store's listings
  store_id: parseAsInteger.withOptions(click),
  sort: parseAsStringLiteral(sortOptions)
    .withDefault("recommended")
    .withOptions(click),
  view: parseAsStringLiteral(viewOptions).withDefault("grid").withOptions(click),
  page: parseAsInteger.withDefault(1).withOptions(click),
};

export const loadBrowseParams = createLoader(filtersParsers);

// Category fields can't take over the page's own params
const RESERVED_PARAMS: ReadonlySet<string> = new Set([
  ...Object.keys(filtersParsers),
  TYPE_PARAM,
]);

// Filters of `category` that the sidebar shows
export function getCategoryFilterFields(category: CatalogCategory) {
  return getFilterFields(category, RESERVED_PARAMS);
}

// Every URL param of the category's own filters
export function getCategoryFilterParams(category: CatalogCategory) {
  return getFilterParams(category, RESERVED_PARAMS);
}

type AnyParser = SingleParserBuilder<unknown>;

// URL parsers of the category's own filters
export function buildFieldParsers(category: CatalogCategory | null) {
  const parsers: Record<string, AnyParser> = {};
  if (!category) return parsers;

  const list = () =>
    parseAsArrayOf(parseAsString).withDefault([]).withOptions(click);

  if (category.types.length) parsers[TYPE_PARAM] = list() as AnyParser;

  for (const field of getCategoryFilterFields(category)) {
    switch (field.type) {
      case "select":
      case "multiselect":
        parsers[field.key] = list() as AnyParser;
        break;
      case "bool":
        parsers[field.key] = parseAsBoolean
          .withDefault(false)
          .withOptions(click) as AnyParser;
        break;
      case "text":
        parsers[field.key] = parseAsString
          .withDefault("")
          .withOptions(typing) as AnyParser;
        break;
      case "unit_number": {
        const units = field.units!.map((unit) => unit.value);
        parsers[unitParam(field.key)] = parseAsStringLiteral(units)
          .withDefault(units[0])
          .withOptions(click) as AnyParser;
      }
      // falls through
      case "number":
        parsers[minParam(field.key)] = parseAsFloat.withOptions(
          typing,
        ) as AnyParser;
        parsers[maxParam(field.key)] = parseAsFloat.withOptions(
          typing,
        ) as AnyParser;
        break;
    }
  }

  return parsers;
}

// The category's params that change while the user types
export function getTypingParams(category: CatalogCategory | null) {
  const params = new Set<string>();
  if (!category) return params;
  for (const field of getCategoryFilterFields(category)) {
    if (field.type === "text") params.add(field.key);
    if (field.type === "number" || field.type === "unit_number") {
      params.add(minParam(field.key)).add(maxParam(field.key));
    }
  }
  return params;
}

export type SearchParams = Record<string, string | string[] | undefined>;

// What the listings search is asked for: every param but the layout
export function toListingsQuery(
  searchParams: SearchParams,
): Record<string, string> {
  const query: Record<string, string> = {};
  for (const [key, value] of Object.entries(searchParams)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (key !== "view" && first) query[key] = first;
  }
  return query;
}
