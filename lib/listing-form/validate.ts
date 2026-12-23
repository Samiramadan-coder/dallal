// Checks the listing form against the catalog's rules, before the API does
// (it checks again). Usable on the server and in the browser

import type { CatalogCategory, CatalogField } from "@/types/catalog";
import type { ListingMode } from "@/types/listing";
import { isVisible, pricingModeOf } from "./fields";
import { silverWeight } from "./silver-estimate";
import { isEmptyValue, toNumber, type ListingFormValues, type UnitInput } from "./values";

// next-intl's translator for "ListingForm.errors"
type Translate = (key: string, values?: Record<string, string | number>) => string;

export type FormIssue = { name: string; message: string };

type Rules = {
  max_length?: number;
  min?: number;
  max?: number;
  integer?: boolean;
  lte_field?: string;
  required_if_gt?: { field: string; value: number };
};

const attr = (key: string) => `attributes.${key}`;

// In the field's base unit (e.g. tola → grams), so two weights compare
function baseAmount(field: CatalogField, value: UnitInput): number {
  const factor = field.units?.find((unit) => unit.value === value.unit)?.factor ?? 1;
  return toNumber(value.value) * factor;
}

function numberOf(field: CatalogField, values: ListingFormValues): number {
  const value = values.attributes[field.key];
  if (field.type === "unit_number") return baseAmount(field, value as UnitInput);
  return toNumber(String(value ?? ""));
}

function isRequired(field: CatalogField, values: ListingFormValues, all: CatalogField[]): boolean {
  if (field.required) return true;
  const rule = (field.validation as Rules | null)?.required_if_gt;
  if (!rule) return false;
  const other = all.find((candidate) => candidate.key === rule.field);
  return !!other && numberOf(other, values) > rule.value;
}

function checkField(
  t: Translate,
  field: CatalogField,
  values: ListingFormValues,
  all: CatalogField[],
): string | null {
  const value = values.attributes[field.key];
  const rules = (field.validation ?? {}) as Rules;

  if (isEmptyValue(value)) {
    return isRequired(field, values, all) ? t("required", { field: field.label }) : null;
  }

  if (field.type === "text" && rules.max_length && String(value).trim().length > rules.max_length) {
    return t("maxLength", { field: field.label, max: rules.max_length });
  }

  if (field.type === "number" || field.type === "unit_number") {
    const raw = field.type === "unit_number" ? (value as UnitInput).value : String(value);
    const amount = toNumber(raw);
    if (!Number.isFinite(amount)) return t("number", { field: field.label });
    if (rules.integer && !Number.isInteger(amount)) return t("integer", { field: field.label });
    if (rules.min !== undefined && amount < rules.min) return t("min", { field: field.label, min: rules.min });
    if (rules.max !== undefined && amount > rules.max) return t("max", { field: field.label, max: rules.max });

    const other = rules.lte_field && all.find((candidate) => candidate.key === rules.lte_field);
    if (other && !isEmptyValue(values.attributes[other.key]) && numberOf(field, values) > numberOf(other, values)) {
      return t("notMoreThan", { field: field.label, other: other.label });
    }
  }

  return null;
}

// The visible fields' problems, in form order
export function validateFields(
  t: Translate,
  fields: CatalogField[],
  values: ListingFormValues,
  all: CatalogField[] = fields,
): FormIssue[] {
  const issues: FormIssue[] = [];
  for (const field of fields) {
    if (!isVisible(field, values)) continue;
    const message = checkField(t, field, values, all);
    if (message) issues.push({ name: attr(field.key), message });
  }
  return issues;
}

// Fixed-price categories: a price, an optional lower "accept from" price,
// and the individual market's cap for the country
export function validatePrice(
  t: Translate,
  category: CatalogCategory,
  values: ListingFormValues,
  mode: ListingMode,
  // A certificate lifts the cap, or can still be added to this draft
  capLifted = false,
  // The category's form fields (live silverware's weight is one)
  fields: CatalogField[] = [],
): FormIssue[] {
  const issues: FormIssue[] = [];
  if (pricingModeOf(category, values, mode) === "live") {
    // Live silverware needs the weight and a purity the silver price exists for
    const purity = String(values.attributes.purity ?? "");
    if (category.key === "silverware") {
      // Without a weight the API saves the draft with no price
      if (!silverWeight(fields, values)) issues.push({ name: "pricing_mode", message: t("silverWeight") });
      if (!["925", "999"].includes(purity)) issues.push({ name: "pricing_mode", message: t("silverPurity") });
    }
    if (values.min_price.trim()) {
      const min = toNumber(values.min_price);
      if (!Number.isFinite(min) || min <= 0) issues.push({ name: "min_price", message: t("pricePositive") });
    }
    return issues;
  }

  const price = toNumber(values.price);
  if (!values.price.trim()) issues.push({ name: "price", message: t("priceRequired") });
  else if (!Number.isFinite(price) || price <= 0) issues.push({ name: "price", message: t("pricePositive") });

  const cap =
    mode === "personal" && !capLifted ? category.market_rule?.max_price_individual : null;
  if (cap && Number.isFinite(price) && price > cap.amount) {
    issues.push({ name: "price", message: t("priceCap", { max: cap.formatted }) });
  }

  if (values.min_price.trim()) {
    const min = toNumber(values.min_price);
    if (!Number.isFinite(min) || min <= 0) issues.push({ name: "min_price", message: t("pricePositive") });
    else if (Number.isFinite(price) && min > price) issues.push({ name: "min_price", message: t("minPrice") });
  }
  return issues;
}
