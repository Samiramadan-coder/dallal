import "server-only";

import { getCatalog } from "@/lib/api/catalog";
import { getCities } from "@/lib/api/global";
import { getMakingDefaults } from "@/lib/api/my-store";
import { getMetalPrices } from "@/lib/api/prices";
import { getCountryCode } from "@/lib/api/selected-country";
import { silverRatesOf } from "@/lib/listing-form/silver-estimate";
import { requireStore } from "@/lib/store-session";
import type { Listing, ListingMode } from "@/types/listing";
import { LISTING_EDITORS } from "@/types/my-store";
import ListingWizard from "./listing-wizard";

// Loads what the wizard needs for the seller's market: the catalog's
// categories (both markets for a store, individual_market otherwise), the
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
  const [catalog, cities, makingDefaults, silverRates] = await Promise.all([
    getCatalog(),
    getCountryCode().then((code) => getCities(code.toUpperCase())),
    store ? getMakingDefaults(store.id) : Promise.resolve([]),
    // A store can price silverware live
    store ? getCountryCode().then((code) => getMetalPrices(code).then(silverRatesOf)) : Promise.resolve(null),
  ]);

  // A store lists in the merchant categories and the individual market's;
  // an individual only in the market's
  const categories = catalog.categories.filter(
    (category) => mode === "store" || category.audience === "individual_market",
  );

  return (
    <ListingWizard
      mode={mode}
      categories={categories}
      commonFields={catalog.common_fields}
      cities={cities}
      makingCategories={[...new Set(makingDefaults.map((d) => d.category))]}
      silverRates={silverRates}
      listing={listing}
      doneHref={doneHref}
    />
  );
}
