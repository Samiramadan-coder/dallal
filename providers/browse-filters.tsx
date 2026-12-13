"use client";

import { debounce, useQueryStates } from "nuqs";
import { createContext, useContext, useMemo, useTransition } from "react";
import {
  buildFieldParsers,
  filtersParsers,
  getCategoryFilterFields,
  getCategoryFilterParams,
  getTypingParams,
} from "@/lib/browse-params";
import { unitParam } from "@/lib/catalog";
import type { FieldFilters } from "@/types/browse";
import type { CatalogCategory, CatalogField } from "@/types/catalog";
import type { City } from "@/types/global";
import type { ListingCard, SearchFacets } from "@/types/search";

// Typed values reach the server once the user pauses
const typingOptions = () =>
  ({ history: "replace", limitUrlUpdates: debounce(400) }) as const;

// A field filter is set when it differs from "nothing picked"
function isSet(value: FieldFilters[string]) {
  if (Array.isArray(value)) return value.length > 0;
  return value !== null && value !== undefined && value !== false && value !== "";
}

// The page's own params that change while the user types
const TYPED = new Set(["q", "price_min", "price_max"]);

type Filters = ReturnType<typeof useQueryStates<typeof filtersParsers>>[0];
type FiltersUpdate = { [K in keyof Filters]?: Filters[K] | null };

type BrowseFiltersContextType = {
  filters: Filters;
  // Also goes back to page 1, unless only the layout or page changes
  setFilters: (values: FiltersUpdate) => void;
  // Merchant categories from the catalog, in API order
  categories: CatalogCategory[];
  // The URL's category; null = all (or an unknown key)
  activeCategory: CatalogCategory | null;
  // The category comes from the route (/market/[category]), not ?category=,
  // so it can't be changed or cleared
  fixedCategory: boolean;
  // Fields every listing has (condition, negotiable…)
  commonFields: CatalogField[];
  // Cities of the browse country, for the city_id filter
  cities: City[];
  // Filters of the active category, keyed by URL param
  fieldFilters: FieldFilters;
  setFieldFilters: (values: FieldFilters) => void;
  // Switches category and drops the old category's filters
  selectCategory: (key: string | null) => void;
  // One page of the matches, from the server
  results: ListingCard[];
  // Match counts per filter option, for these results
  facets: SearchFacets;
  // Every match, on all pages
  total: number;
  // Changes when a new set of results arrives
  resultsKey: string;
  // The server is rendering the new results
  isPending: boolean;
  // True when any filter other than search, sort and layout is set
  hasFilters: boolean;
  /** Clears every filter except search, sort and layout. */
  resetFilters: () => void;
};

const BrowseFiltersContext = createContext<BrowseFiltersContextType | null>(
  null,
);

const NO_FACETS: SearchFacets = {};

const nullAll = (keys: readonly string[]) =>
  Object.fromEntries(keys.map((key) => [key, null]));

export function BrowseFiltersProvider({
  categories = [],
  category,
  commonFields,
  cities,
  results = [],
  facets = NO_FACETS,
  total = results.length,
  resultsKey = "",
  children,
}: {
  // Categories picked with ?category= (browse tabs)
  categories?: CatalogCategory[];
  // A fixed category instead, e.g. from the route
  category?: CatalogCategory;
  commonFields: CatalogField[];
  cities: City[];
  results?: ListingCard[];
  facets?: SearchFacets;
  total?: number;
  resultsKey?: string;
  children: React.ReactNode;
}) {
  const [isPending, startTransition] = useTransition();
  // A filter change renders the page again on the server
  const urlOptions = { shallow: false, scroll: false, startTransition };

  const [filters, setFiltersState] = useQueryStates(filtersParsers, urlOptions);
  const fixedCategory = !!category;

  const activeCategory = useMemo(
    () =>
      category ?? categories.find((c) => c.key === filters.category) ?? null,
    [category, categories, filters.category],
  );

  // Rebuilt when the category changes, so only its params are read
  const fieldParsers = useMemo(
    () => buildFieldParsers(activeCategory),
    [activeCategory],
  );
  const [fieldFilters, setFieldFiltersState] = useQueryStates(
    fieldParsers,
    urlOptions,
  );

  const value = useMemo<BrowseFiltersContextType>(() => {
    const fieldParams = activeCategory
      ? getCategoryFilterParams(activeCategory)
      : [];
    const unitParams = new Set(
      activeCategory
        ? getCategoryFilterFields(activeCategory)
            .filter((field) => field.type === "unit_number")
            .map((field) => unitParam(field.key))
        : [],
    );
    const typingParams = getTypingParams(activeCategory);
    const clearFields = () => {
      if (fieldParams.length) setFieldFiltersState(nullAll(fieldParams));
    };

    const setFilters = (values: FiltersUpdate) => {
      const keys = Object.keys(values);
      const keepsPage = keys.every((key) => key === "view" || key === "page");
      setFiltersState(
        keepsPage ? values : { ...values, page: null },
        keys.some((key) => TYPED.has(key)) ? typingOptions() : undefined,
      );
    };

    const hasFilters =
      (!!activeCategory && !fixedCategory) ||
      filters.city_id != null ||
      filters.condition.length > 0 ||
      filters.negotiable ||
      filters.price_min != null ||
      filters.price_max != null ||
      filters.seller_type != null ||
      filters.delivery ||
      filters.store_id != null ||
      Object.entries(fieldFilters).some(
        // The unit alone isn't a filter
        ([param, v]) =>
          !unitParams.has(param) && isSet(v as FieldFilters[string]),
      );

    return {
      filters,
      setFilters,
      categories,
      activeCategory,
      fixedCategory,
      commonFields,
      cities,
      fieldFilters: fieldFilters as FieldFilters,
      setFieldFilters: (values) => {
        const options = Object.keys(values).some((k) => typingParams.has(k))
          ? typingOptions()
          : undefined;
        setFieldFiltersState(values, options);
        setFiltersState({ page: null }, options);
      },
      selectCategory: (key) => {
        if (fixedCategory || (key ?? "") === filters.category) return;
        // Both updates land in the same URL change
        clearFields();
        // Condition and negotiable only filter inside a category
        setFilters(
          key
            ? { category: key }
            : { category: null, condition: null, negotiable: null },
        );
      },
      results,
      facets,
      total,
      resultsKey,
      isPending,
      hasFilters,
      resetFilters: () => {
        clearFields();
        setFilters({
          category: null,
          city_id: null,
          condition: null,
          negotiable: null,
          price_min: null,
          price_max: null,
          seller_type: null,
          delivery: null,
          store_id: null,
        });
      },
    };
  }, [
    filters,
    setFiltersState,
    categories,
    activeCategory,
    fixedCategory,
    commonFields,
    cities,
    fieldFilters,
    setFieldFiltersState,
    results,
    facets,
    total,
    resultsKey,
    isPending,
  ]);

  return (
    <BrowseFiltersContext.Provider value={value}>
      {children}
    </BrowseFiltersContext.Provider>
  );
}

export function useBrowseFilters() {
  const context = useContext(BrowseFiltersContext);

  if (!context) {
    throw new Error(
      "useBrowseFilters must be used inside BrowseFiltersProvider",
    );
  }

  return context;
}
