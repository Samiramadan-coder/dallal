import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/api/catalog";
import { getLocation } from "@/lib/api/location";
import { getMarketCategory } from "@/lib/api/market";
import { getSelectedCountryCities } from "@/lib/api/selected-country";
import Safety from "@/components/market/safety";
import Results from "@/components/browse/results";
import Toolbar from "@/components/browse/toolbar";
import FiltersSidebar from "@/components/browse/filters";
import CategoryHero from "@/components/market/category-hero";
import ActiveFilters from "@/components/browse/active-filters";
import { BrowseFiltersProvider } from "@/providers/browse-filters";
import { toListingsQuery, type SearchParams } from "@/lib/browse-params";
import { toSearchApiQuery } from "@/lib/search-query";

// Search params the market endpoint doesn't take: it is individuals only, and
// the category is in the path
const NOT_TAKEN = ["category", "seller_type", "delivery", "store_id"];

// /market/[category]: one individual-market category with its catalog
// filters, like /browse. Filters set URL params; the API returns the matches
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { category: key } = await params;
  const [catalog, cities, location, urlParams] = await Promise.all([
    getCatalog(),
    // Options of the city_id filter
    getSelectedCountryCities(),
    getLocation(),
    searchParams,
  ]);
  // getCatalog() falls back to an empty catalog when the API fails:
  // show ./error.tsx (with retry) rather than a 404
  if (!catalog.version) throw new Error("Failed to load the catalog");

  const category = catalog.categories.find(
    (c) => c.key === key && c.audience === "individual_market",
  );
  if (!category) notFound();

  const query = toSearchApiQuery({
    params: toListingsQuery(urlParams),
    category,
    commonFields: catalog.common_fields,
    location,
  });
  for (const name of NOT_TAKEN) delete query[name];

  const listings = await getMarketCategory(category.key, query);
  if (!listings) notFound();

  return (
    <div className="min-h-screen bg-card-foreground">
      <CategoryHero category={category} />

      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6 md:py-10">
        <BrowseFiltersProvider
          category={category}
          commonFields={catalog.common_fields}
          cities={cities}
          results={listings.data}
          facets={listings.facets}
          total={listings.meta.total}
          resultsKey={JSON.stringify([category.key, query])}
        >
          <div className="flex items-start gap-8">
            <FiltersSidebar />

            <div className="min-w-0 flex-1">
              <Toolbar simple />
              <ActiveFilters />
              <Results meta={listings.meta} />
            </div>
          </div>
        </BrowseFiltersProvider>

        <Safety />
      </div>
    </div>
  );
}
