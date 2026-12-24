import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Hero from "@/components/browse/hero";
import { getCatalog } from "@/lib/api/catalog";
import {
  getCountryCode,
  getSelectedCountry,
  getSelectedCountryCities,
} from "@/lib/api/selected-country";
import { getCountries } from "@/lib/api/global";
import { getMapBranches } from "@/lib/api/map";
import { getHome } from "@/lib/api/home";
import { getLocation } from "@/lib/api/location";
import { searchListings } from "@/lib/api/listings";
import Results from "@/components/browse/results";
import Toolbar from "@/components/browse/toolbar";
import SearchBar from "@/components/browse/search-bar";
import FiltersSidebar from "@/components/browse/filters";
import CategoryTabs from "@/components/browse/category-tabs";
import ActiveFilters from "@/components/browse/active-filters";
import { BrowseFiltersProvider } from "@/providers/browse-filters";
import { browseMetadata } from "@/lib/browse-metadata";
import { toListingsQuery, type SearchParams } from "@/lib/browse-params";
import { toSearchApiQuery } from "@/lib/search-query";
import { withSeo } from "@/lib/seo-metadata";

type Props = {
  params: Promise<{ country: string }>;
  searchParams: Promise<SearchParams>;
};

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const [{ country }, query, locale, t, catalog, countries, selected] =
    await Promise.all([
      params,
      searchParams,
      getLocale(),
      getTranslations("Browse.meta"),
      getCatalog(),
      getCountries(),
      getSelectedCountry(),
    ]);

  const meta = browseMetadata({
    country,
    countryName: selected?.name ?? country.toUpperCase(),
    countries,
    categories: catalog.categories,
    query,
    locale,
    t,
  });
  // The plain /browse page takes the admin's SEO wording (GET /v1/seo
  // "search"); a category page keeps its own, made for that category
  if (query.category) return meta;
  return withSeo(
    "search",
    { title: String(meta.title), description: String(meta.description) },
    meta,
  );
}

// Loading and error states live in ./loading.tsx and ./error.tsx
export default async function Page({ searchParams }: Props) {
  const rawParams = await searchParams;
  const params = toListingsQuery(rawParams);

  // The catalog is cached and shared with every other page that needs it
  const [catalog, cities, location] = await Promise.all([
    getCatalog(),
    // Options of the city_id filter
    getSelectedCountryCities(),
    getLocation(),
  ]);
  // getCatalog() falls back to an empty catalog when the API fails; the page
  // is useless without categories, so show ./error.tsx (with retry) instead
  if (!catalog.version) throw new Error("Failed to load the catalog");

  // The individual market's categories live on /market
  const categories = catalog.categories.filter(
    (category) => category.audience === "merchant",
  );

  // Needs the catalog, to know which of the URL's params are filters
  const query = toSearchApiQuery({
    params,
    category: categories.find((c) => c.key === params.category) ?? null,
    commonFields: catalog.common_fields,
    location,
  });
  // The stores are only asked for when the map is open
  const [listings, branches, home] = await Promise.all([
    searchListings(query),
    rawParams.view === "map"
      ? getCountryCode().then((code) =>
          getMapBranches({
            country: code.toUpperCase(),
            category: params.category,
            city_id: params.city_id,
            lat: location?.lat,
            lng: location?.lng,
          }),
        )
      : undefined,
    // Cached and shared with the home page: its verified stores feed the
    // search field's suggestions. null = none to suggest
    getHome(),
  ]);
  const stores = (home?.verified_shops ?? []).map(({ name, slug }) => ({ name, slug }));

  return (
    <div className="min-h-screen bg-card-foreground">
      <Hero />

      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10">
        <BrowseFiltersProvider
          categories={categories}
          commonFields={catalog.common_fields}
          cities={cities}
          results={listings.data}
          facets={listings.facets}
          total={listings.meta.total}
          resultsKey={JSON.stringify(query)}
        >
          <div className="mb-5">
            <SearchBar stores={stores} />
          </div>

          <div className="mb-5">
            <CategoryTabs />
          </div>

          <div className="flex items-start gap-8">
            <FiltersSidebar />

            <div className="min-w-0 flex-1">
              <Toolbar />
              <ActiveFilters />
              <Results
                meta={listings.meta}
                map={{ branches, fromUser: !!location }}
              />
            </div>
          </div>
        </BrowseFiltersProvider>
      </div>
    </div>
  );
}
