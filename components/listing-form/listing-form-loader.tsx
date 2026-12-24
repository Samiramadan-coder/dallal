import "server-only";

import { getCatalog } from "@/lib/api/catalog";
import { getCities, getCountries } from "@/lib/api/global";
import { getMakingDefaults } from "@/lib/api/my-store";
import { getMetalPrices } from "@/lib/api/prices";
import { getCountryCode } from "@/lib/api/selected-country";
import { silverRatesOf } from "@/lib/listing-form/silver-estimate";
import { getCurrentUser } from "@/lib/session";
import { requireStore } from "@/lib/store-session";
import type { Listing, ListingMode } from "@/types/listing";
import { LISTING_EDITORS } from "@/types/my-store";
import ListingWizard from "./listing-wizard";

// Loads what the wizard needs for the seller's market: the catalog's
// categories (both markets for a store, individual_market otherwise), the
// listing country's cities and, for a store, its usual making charges.
// A listing is in its seller's country, not the one being browsed: the
// store's, or the person's own (primary_country); the API refuses a city of
// another country ("Choose a city of the listing country")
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
  const user = store ? null : await getCurrentUser();
  const country = (store?.country ?? user?.primary_country ?? (await getCountryCode())).toUpperCase();
  const [catalog, cities, countries, makingDefaults, silverRates] = await Promise.all([
    getCatalog(),
    getCities(country),
    getCountries(),
    store ? getMakingDefaults(store.id) : Promise.resolve([]),
    // A store can price silverware live
    store ? getMetalPrices(country.toLowerCase()).then(silverRatesOf) : Promise.resolve(null),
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
      currency={countries.find((c) => c.code.toUpperCase() === country)?.currency ?? null}
      makingCategories={[...new Set(makingDefaults.map((d) => d.category))]}
      silverRates={silverRates}
      listing={listing}
      doneHref={doneHref}
    />
  );
}
