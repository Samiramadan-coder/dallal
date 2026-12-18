// The listing page's version of the catalog rows (lib/listing-display): the
// category first, the making charge as one row, and nothing the page already
// shows elsewhere

import type { ListingSpec } from "@/lib/listing-display";
import type { Listing } from "@/types/listing";

type Words = {
  category: string;
  percent: (value: number) => string;
  perGram: (price: string) => string;
};

export function pageSpecs(listing: Listing, specs: ListingSpec[], words: Words): ListingSpec[] {
  const { making_charge_value: value, making_charge_type: type, negotiable, quantity } = listing.attributes;
  const skipped = new Set<string>();
  // Said next to the price
  if (negotiable !== undefined) skipped.add("negotiable");
  if (Number(quantity) === 1) skipped.add("quantity");

  let making: string | null = null;
  if (typeof value === "number") {
    if (type === "percent") making = words.percent(value);
    else {
      const price = `${listing.price.currency} ${value}`;
      making = type === "per_gram" ? words.perGram(price) : price;
    }
    skipped.add("making_charge_value");
  }

  return [
    { key: "category", label: words.category, value: listing.category_name },
    ...specs
      .filter((spec) => !skipped.has(spec.key))
      .map((spec) => (spec.key === "making_charge_type" && making ? { ...spec, value: making } : spec)),
  ];
}
