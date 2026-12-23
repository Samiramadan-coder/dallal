// Which catalog fields the listing form shows, and on which step. Usable on
// the server and in the browser

import type { CatalogAudience, CatalogCategory, CatalogField, CatalogFieldType } from "@/types/catalog";
import type { ListingMode } from "@/types/listing";
import type { ListingFormValues } from "./values";

export const LISTING_STEPS = ["category", "details", "price", "photos", "review"] as const;
export type ListingStep = (typeof LISTING_STEPS)[number];

// The common field the photos step handles (media is uploaded on its own)
export const PHOTOS_KEY = "photos";
export const CITY_KEY = "city_id";

// Category fields shown with the price, not the details
const PRICE_KEYS: ReadonlySet<string> = new Set([
  "making_charge_type",
  "making_charge_value",
  "premium_type",
  "premium_value",
  "negotiable",
]);

// Types the form can draw. `file` fields other than photos aren't sent by
// the JSON draft (the contract for them isn't known yet)
const FORM_TYPES: ReadonlySet<CatalogFieldType> = new Set([
  "text",
  "number",
  "unit_number",
  "select",
  "multiselect",
  "bool",
  "date",
]);

// Long text gets a textarea
export const LONG_TEXT = 500;

// A field with an audience is for that market only

// Silverware is the one category a store can price live or fixed
const SWITCHABLE = "silverware";

// "live" or "fixed" for this listing: the category's, except a store's
// silverware, which follows the form's switch
export function pricingModeOf(
  category: CatalogCategory,
  values: Pick<ListingFormValues, "pricing_mode">,
  mode: ListingMode,
): "live" | "fixed" {
  return mode === "store" && category.key === SWITCHABLE ? values.pricing_mode : category.pricing_mode;
}

// Reviewed before it goes live. The individual market's review is for
// individuals: a store's listing there publishes straight away (DH-171)
export function isReviewed(category: CatalogCategory, mode: ListingMode): boolean {
  if (mode === "store" && category.audience === "individual_market") return false;
  return category.always_review || !!category.market_rule?.requires_review;
}

export const canSwitchPricing = (category: CatalogCategory, mode: ListingMode) =>
  mode === "store" && category.key === SWITCHABLE;

// Every field the form can draw for this category, in API order: the common
// fields, then the category's. `audience` is the category's market by default:
// a store listing in the individual market's categories fills them as the
// market does. A sell request (an individual in a merchant category) passes
// individual_market
export function formFields(
  category: CatalogCategory,
  commonFields: CatalogField[],
  audience: CatalogAudience = category.audience,
): CatalogField[] {
  const forbidden = new Set(category.forbidden_fields);
  return [...commonFields, ...category.fields].filter(
    (field) =>
      field.key !== PHOTOS_KEY &&
      FORM_TYPES.has(field.type) &&
      !forbidden.has(field.key) &&
      (!field.audience || field.audience === audience),
  );
}

export function stepOfField(key: string): ListingStep {
  if (key === "category" || key === "type") return "category";
  if (key === "price" || key === "min_price" || PRICE_KEYS.has(key)) return "price";
  if (key === PHOTOS_KEY || key === "media") return "photos";
  return "details";
}

export function fieldsOfStep(fields: CatalogField[], step: ListingStep): CatalogField[] {
  return fields.filter((field) => stepOfField(field.key) === step);
}

// show_if: { has_stones: true } or { type: "diamond_jewellery" }. Every
// condition must hold; `type` is the listing's sub-type
export function isVisible(field: CatalogField, values: ListingFormValues): boolean {
  if (!field.show_if) return true;
  return Object.entries(field.show_if).every(([key, expected]) => {
    const actual = key === "type" ? values.type : values.attributes[key];
    if (Array.isArray(expected)) return expected.includes(actual);
    return actual === expected;
  });
}

// Options of a select: its own, or the cities (validation.options_source)
export function isCityField(field: CatalogField): boolean {
  return field.key === CITY_KEY || field.validation?.options_source === "cities";
}
