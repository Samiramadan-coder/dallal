// Which catalog fields a sell request asks for. Usable on the server and in
// the browser

import { CITY_KEY, formFields, stepOfField } from "@/lib/listing-form/fields";
import type { ListingFormValues } from "@/lib/listing-form/values";
import type { CatalogCategory, CatalogField } from "@/types/catalog";

// The categories stores buy (POST /v1/sell-requests)
export const SELL_CATEGORIES: ReadonlySet<string> = new Set([
  "gold_jewellery",
  "bullion_coins",
  "diamonds",
  "luxury_watches",
  "gemstones_pearls",
]);

// The categories POST /v1/sell-requests/estimate can value from today's price
export const GOLD_ESTIMATE_CATEGORIES: ReadonlySet<string> = new Set(["gold_jewellery", "bullion_coins"]);

export const MAX_SELL_PHOTOS = 10;
export const MAX_ACTIVE_HOURS = 72;

// The listing form's values plus what only a sell request has
export type SellFormValues = ListingFormValues & {
  city: string;
  expected_price: string;
  note: string;
};

// The category's fields as the individual fills them, plus the common
// `condition`. No title, description, making charge or price: the stores
// make the offers
export function sellFields(category: CatalogCategory, commonFields: CatalogField[]): CatalogField[] {
  const own = new Set(category.fields.map((field) => field.key));
  const condition = commonFields.filter((field) => field.key === "condition" && !own.has(field.key));
  const skipped = new Set(["title", "description", CITY_KEY]);

  return formFields(category, condition, "individual_market").filter(
    (field) => !skipped.has(field.key) && stepOfField(field.key) !== "price",
  );
}
