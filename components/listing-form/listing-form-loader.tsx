import "server-only";

import { getCatalog } from "@/lib/api/catalog";
import { getCities } from "@/lib/api/global";
import { getMakingDefaults } from "@/lib/api/my-store";
import { getCountryCode } from "@/lib/api/selected-country";
import { requireStore } from "@/lib/store-session";
import type { Listing, ListingMode } from "@/types/listing";
import { LISTING_EDITORS } from "@/types/my-store";
import ListingWizard from "./listing-wizard";

// Loads what the wizard needs for the seller's market: the catalog's
// categories (merchant for a store, individual_market otherwise), the
// country's cities and, for a store, its usual making charges
export default async function ListingFormLoader({
  mode,
  listing,
  doneHref,
}: {
  mode: ListingMode;
  listing?: Listing | null;
  doneHref: string;
}) {
  const store = mode === "store" ? (await requireStore(LISTING_EDITORS)).store : null;
  const [catalog, cities, makingDefaults] = await Promise.all([
    getCatalog(),
    getCountryCode().then((code) => getCities(code.toUpperCase())),
    store ? getMakingDefaults(store.id) : Promise.resolve([]),
  ]);

  const audience = mode === "store" ? "merchant" : "individual_market";
  const categories = catalog.categories.filter((category) => category.audience === audience);

  return (
    <ListingWizard
      mode={mode}
      categories={categories}
      commonFields={catalog.common_fields}
      cities={cities}
      makingCategories={[...new Set(makingDefaults.map((d) => d.category))]}
      listing={listing}
      doneHref={doneHref}
    />
  );
}
