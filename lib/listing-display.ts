// A listing's attributes as label / value rows, with the catalog's labels in
// the page's language. Usable on the server and in the browser

import type { Catalog, CatalogField } from "@/types/catalog";
import type { Listing } from "@/types/listing";

export type ListingSpec = { key: string; label: string; value: string };

// Shown elsewhere on the page, or not at all
const SKIPPED = new Set(["title", "description", "photos", "city_id"]);

// Translated words the rows need: "Yes", "No" and the sub-type's label
type Words = { yes: string; no: string; type: string };

function display(field: CatalogField, value: unknown, words: Words): string | null {
  if (value === null || value === undefined || value === "") return null;
  const option = (v: unknown) => field.options?.find((o) => o.value === String(v))?.label ?? String(v);

  switch (field.type) {
    case "bool":
      return value === true || value === 1 || value === "1" ? words.yes : words.no;
    case "multiselect":
      return Array.isArray(value) && value.length ? value.map(option).join(", ") : null;
    case "unit_number": {
      if (typeof value !== "object") return String(value);
      const { value: amount, unit } = value as { value: number; unit: string };
      const label = field.units?.find((u) => u.value === unit)?.label ?? unit;
      return `${amount} ${label}`;
    }
    case "select":
      return option(value);
    case "file":
      return null;
    default:
      return String(value);
  }
}

// In catalog order: the common fields, then the category's. Fields the
// catalog no longer has are left out
export function listingSpecs(listing: Listing, catalog: Catalog, words: Words): ListingSpec[] {
  const category = catalog.categories.find((c) => c.key === listing.category);
  const fields = [...catalog.common_fields, ...(category?.fields ?? [])];
  const specs: ListingSpec[] = [];

  if (listing.type && category) {
    const type = category.types.find((t) => t.key === listing.type);
    if (type) specs.push({ key: "type", label: words.type, value: type.name });
  }

  for (const field of fields) {
    if (SKIPPED.has(field.key) || field.hidden_from_public) continue;
    const value = display(field, listing.attributes[field.key], words);
    if (value !== null) specs.push({ key: field.key, label: field.label, value });
  }
  return specs;
}
