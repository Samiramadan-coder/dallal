import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import type { Catalog, CatalogAudience } from "@/types/catalog";

import { api, type RequestOptions } from "./client";
import { getCountryCode } from "./selected-country";

// Categories and their fields rarely change: public (no token) and cached for
// an hour across all requests, per language and country. Refresh early with
// revalidateTag("catalog")
const CATALOG_REQUEST: RequestOptions = {
  auth: false,
  next: { revalidate: 3600, tags: ["catalog"] },
};

const EMPTY_CATALOG: Catalog = {
  version: "",
  common_fields: [],
  categories: [],
};

// ?country= adds each category's market_rule for that country (null without)
const fetchCatalog = cache(async (country: string): Promise<Catalog> => {
  try {
    const res = await api.get<{ data: Catalog }>(
      `/v1/catalog?country=${encodeURIComponent(country)}`,
      CATALOG_REQUEST,
    );

    return res.data;
  } catch (error) {
    unstable_rethrow(error);
    console.error(`failed to load the catalog of ${country}`, error);
    return EMPTY_CATALOG;
  }
});

// Catalog of a given country, for data that isn't tied to the URL's one
export function getCatalogFor(country: string): Promise<Catalog> {
  return fetchCatalog(country.toUpperCase());
}

// Listing categories with their fields, for the URL's country. Deduped per
// request, so any number of Server Components can call it
export async function getCatalog(): Promise<Catalog> {
  return fetchCatalog((await getCountryCode()).toUpperCase());
}

// Categories of one market: "merchant" (browse) or "individual_market"
export async function getCategories(audience?: CatalogAudience) {
  const { categories } = await getCatalog();

  return audience
    ? categories.filter((category) => category.audience === audience)
    : categories;
}
