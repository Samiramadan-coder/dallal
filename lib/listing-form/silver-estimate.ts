// A store's live silverware: the preview is the weight × the country's silver
// price for the purity. The API adds VAT and rounds the final price, so this
// is an estimate. Usable on the server and in the browser

import type { CatalogField } from "@/types/catalog";
import type { MetalPrices } from "@/types/prices";
import { isVisible } from "./fields";
import { grams } from "./live-estimate";
import { toNumber, type ListingFormValues, type UnitInput } from "./values";

export type SilverRates = { currency: string; perGram: Record<string, number> };

const PURITIES = ["925", "999"];

export function silverRatesOf(prices: MetalPrices | null): SilverRates | null {
  const perGram: Record<string, number> = {};
  for (const price of prices?.prices.silver ?? []) {
    if (PURITIES.includes(price.karat)) perGram[price.karat] = price.price_per_gram.amount;
  }
  return prices && Object.keys(perGram).length ? { currency: prices.currency, perGram } : null;
}

// The weight in grams. Silverware's catalog field is a plain number (grams);
// a weight with units goes through the unit's factor. null when missing
export function silverWeight(fields: CatalogField[], values: ListingFormValues): number | null {
  const field = fields.find(
    (f) => (f.type === "number" || f.type === "unit_number") && /weight/i.test(f.key) && isVisible(f, values),
  );
  if (!field) return null;
  const value = values.attributes[field.key];
  if (field.type === "unit_number") return grams(field, value as UnitInput);
  const amount = toNumber(String(value ?? ""));
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

// null while the weight or a priced purity is missing
export function silverEstimate(
  fields: CatalogField[],
  values: ListingFormValues,
  rates: SilverRates | null,
): { purity: string; weight: number; total: number; currency: string } | null {
  const weight = silverWeight(fields, values);
  const purity = String(values.attributes.purity ?? "");
  const rate = rates?.perGram[purity];
  if (!rates || !weight || !rate) return null;
  return { purity, weight, total: weight * rate, currency: rates.currency };
}
