import type { Metadata } from "next";
import type { Locale } from "next-intl";

import { routing } from "@/i18n/routing";
import { localizePath } from "@/lib/auth-routes";
import { loadBrowseParams, type SearchParams } from "@/lib/browse-params";
import { DEFAULT_COUNTRY } from "@/lib/country";
import type { CatalogCategory } from "@/types/catalog";
import type { Country } from "@/types/global";

// Params that keep a browse page indexable; any other one is a filter
const INDEXABLE_PARAMS = new Set(["category", "page", "view"]);
const TRACKING_PARAM = /^(utm_|gclid$|fbclid$)/;

// /browse: each category and page is its own indexable URL, with a version
// per language and country. Filtered, searched or sorted lists aren't indexed
export function browseMetadata({
  country,
  countryName,
  countries,
  categories,
  query,
  locale,
  t,
}: {
  country: string;
  countryName: string;
  countries: Country[];
  categories: CatalogCategory[];
  query: SearchParams;
  locale: Locale;
  t: (key: string, values?: Record<string, string>) => string;
}): Metadata {
  const { category: key, page } = loadBrowseParams(query);
  const category = categories.find(
    (c) => c.key === key && c.audience === "merchant",
  );

  const params = new URLSearchParams();
  if (category) params.set("category", category.key);
  if (page > 1) params.set("page", String(page));
  const search = params.size ? `?${params}` : "";
  const path = (l: Locale, c: string) =>
    `${localizePath("/browse", l, c)}${search}`;

  const languages: Record<string, string> = {
    "x-default": path(routing.defaultLocale, DEFAULT_COUNTRY),
  };
  for (const c of countries.filter((c) => c.status === "live")) {
    for (const l of routing.locales) {
      languages[`${l}-${c.code.toUpperCase()}`] = path(l, c.code.toLowerCase());
    }
  }

  const filtered = Object.keys(query).some(
    (name) => !INDEXABLE_PARAMS.has(name) && !TRACKING_PARAM.test(name),
  );
  const values = { country: countryName, category: category?.name ?? "" };

  return {
    title: t(category ? "categoryTitle" : "title", values),
    description: t(category ? "categoryDescription" : "description", values),
    alternates: { canonical: path(locale, country), languages },
    ...(filtered && { robots: { index: false, follow: true } }),
  };
}
