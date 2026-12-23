// What the price step's live preview asks the calculator (POST
// /v1/calculator/value) for, from the form's values. The catalog doesn't
// tag which field is the karat or the weight, so they're found by key.
// Usable on the server and in the browser

import type { CatalogField } from "@/types/catalog";
import type { MakingType, ValueRequest } from "@/types/calculator";
import { isVisible } from "./fields";
import { toNumber, type ListingFormValues, type UnitInput } from "./values";

// The karats the calculator prices (gold only)
const KARATS = new Set(["24", "22", "21", "18", "14"]);
const MAKING_TYPES: ReadonlySet<string> = new Set<MakingType>(["percent", "per_gram", "fixed"]);
const GRAM_UNITS = new Set(["g", "gram", "grams"]);

export type LiveEstimateInput = {
  // null when the weight or karat is missing or not priced
  request: Omit<ValueRequest, "country"> | null;
  // Added to the calculator's result; 0 when there's none
  stones: number;
};

// Weight in grams, through the unit's factor to the base unit (grams)
export function grams(field: CatalogField, value: UnitInput): number | null {
  const base = field.units?.[0]?.value;
  if (!base || !GRAM_UNITS.has(base.toLowerCase())) return null;
  const factor = field.units?.find((unit) => unit.value === value.unit)?.factor ?? 1;
  const amount = toNumber(value.value) * factor;
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

export function liveEstimateInput(fields: CatalogField[], values: ListingFormValues): LiveEstimateInput {
  const shown = fields.filter((field) => isVisible(field, values));
  const attr = (field: CatalogField | undefined) => (field ? values.attributes[field.key] : undefined);

  const karatField = shown.find((f) => f.type === "select" && /karat/i.test(f.key));
  const weightField = shown.find((f) => f.type === "unit_number" && /weight/i.test(f.key));
  const stonesField = shown.find((f) => f.type === "number" && /stone/i.test(f.key) && /value|price/i.test(f.key));

  const karat = String(attr(karatField) ?? "").match(/\d+/)?.[0];
  const weight = weightField ? grams(weightField, attr(weightField) as UnitInput) : null;
  const stoneAmount = toNumber(String(attr(stonesField) ?? ""));
  const stones = Number.isFinite(stoneAmount) && stoneAmount > 0 ? stoneAmount : 0;

  if (!karat || !KARATS.has(karat) || !weight) return { request: null, stones };

  const makingType = String(values.attributes.making_charge_type ?? "");
  const makingValue = toNumber(String(values.attributes.making_charge_value ?? ""));
  const making =
    MAKING_TYPES.has(makingType) && Number.isFinite(makingValue) && makingValue > 0
      ? { type: makingType as MakingType, value: makingValue }
      : undefined;

  return { request: { karat, weight, unit: "gram", ...(making && { making }) }, stones };
}
