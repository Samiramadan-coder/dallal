// The listing form's values and their conversion to and from the API.
// Usable on the server and in the browser

import type { CatalogField } from "@/types/catalog";
import type { Listing, ListingAttributes, ListingDraftInput, UnitValue } from "@/types/listing";
import { CITY_KEY, isVisible } from "./fields";

// Inputs keep text; numbers are converted when sent
export type UnitInput = { value: string; unit: string };
export type FieldValue = string | string[] | boolean | UnitInput;

export type ListingFormValues = {
  category: string;
  // "" when the category has no sub-types
  type: string;
  attributes: Record<string, FieldValue>;
  // Only silverware from a store has a choice; the others follow their category
  pricing_mode: "fixed" | "live";
  // Fixed-price listings
  price: string;
  min_price: string;
};

export const EMPTY_LISTING: ListingFormValues = {
  category: "",
  type: "",
  attributes: {},
  pricing_mode: "fixed",
  price: "",
  min_price: "",
};

// A field's value before the user touches it
export function emptyValue(field: CatalogField): FieldValue {
  switch (field.type) {
    case "bool":
      return false;
    case "multiselect":
      return [];
    case "unit_number":
      return { value: "", unit: field.units?.[0]?.value ?? "" };
    default: {
      const fallback = field.validation?.default;
      return fallback === undefined || fallback === null ? "" : String(fallback);
    }
  }
}

function isUnitValue(value: unknown): value is UnitValue {
  return typeof value === "object" && value !== null && "value" in value && "unit" in value;
}

function fromApi(field: CatalogField, value: unknown): FieldValue {
  if (value === null || value === undefined) return emptyValue(field);
  switch (field.type) {
    case "bool":
      return value === true || value === 1 || value === "1";
    case "multiselect":
      return Array.isArray(value) ? value.map(String) : [];
    case "unit_number":
      return isUnitValue(value)
        ? { value: String(value.value), unit: String(value.unit) }
        : { value: String(value), unit: field.units?.[0]?.value ?? "" };
    default:
      return String(value);
  }
}

// Editing: the saved listing's values. The category can't change
export function toFormValues(listing: Listing, fields: CatalogField[]): ListingFormValues {
  const attributes: Record<string, FieldValue> = {};
  for (const field of fields) {
    const saved = field.key === CITY_KEY ? (listing.attributes[CITY_KEY] ?? listing.city?.id) : listing.attributes[field.key];
    attributes[field.key] = fromApi(field, saved);
  }
  const amount = (money: { amount: number } | null | undefined) => (money ? String(money.amount) : "");
  return {
    category: listing.category,
    type: listing.type ?? "",
    attributes,
    pricing_mode: listing.pricing_mode === "live" ? "live" : "fixed",
    price: listing.pricing_mode === "fixed" ? amount(listing.fixed_price ?? listing.price) : "",
    min_price: amount(listing.min_price),
  };
}

// Fills in the fields a newly picked category adds, keeping what's typed
export function withDefaults(values: ListingFormValues, fields: CatalogField[]): ListingFormValues {
  const attributes = { ...values.attributes };
  for (const field of fields) {
    if (!(field.key in attributes)) attributes[field.key] = emptyValue(field);
  }
  return { ...values, attributes };
}

const toNumber = (text: string) => Number(text.trim().replace(",", "."));

function isEmpty(value: FieldValue | undefined): boolean {
  if (value === undefined) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "object") return value.value.trim() === "";
  return false;
}

export { isEmpty as isEmptyValue, toNumber };

function toApi(field: CatalogField, value: FieldValue): unknown {
  switch (field.type) {
    case "number":
      return toNumber(value as string);
    case "unit_number": {
      const unit = value as UnitInput;
      return { value: toNumber(unit.value), unit: unit.unit };
    }
    case "select":
      return field.key === CITY_KEY ? Number(value) : value;
    case "text":
      return (value as string).trim();
    default:
      return value;
  }
}

// The body of POST /listings (PUT takes it without the category). Hidden
// fields (show_if) and empty ones are left out; booleans are always sent
export function toDraftInput(
  values: ListingFormValues,
  fields: CatalogField[],
  pricingMode: "live" | "fixed",
): ListingDraftInput {
  const attributes: ListingAttributes = {};
  for (const field of fields) {
    const value = values.attributes[field.key];
    if (!isVisible(field, values) || (field.type !== "bool" && isEmpty(value))) continue;
    attributes[field.key] = toApi(field, value ?? emptyValue(field));
  }

  const fixed = pricingMode === "fixed";
  return {
    category: values.category,
    pricing_mode: pricingMode,
    type: values.type || null,
    attributes,
    price: fixed && values.price.trim() ? toNumber(values.price) : null,
    // A live listing's lowest price is optional too
    min_price: values.min_price.trim() ? toNumber(values.min_price) : null,
  };
}
