import type { MetadataRoute } from "next";

import { routing } from "@/i18n/routing";
import { getCatalogFor } from "@/lib/api/catalog";
import { getHelpArticles } from "@/lib/api/content";
import { getCountries } from "@/lib/api/global";
import { getSitemapData } from "@/lib/api/sitemap";
import { localizePath } from "@/lib/auth-routes";
import { DEFAULT_COUNTRY } from "@/lib/country";
import { getSiteUrl } from "@/lib/site-url";

// The site address comes from the request when it isn't configured
export const dynamic = "force-dynamic";

// The most one sitemap file may hold
const MAX_URLS = 50_000;

// Indexable pages that every live country has
const PAGES = [
  "/",
  "/browse",
  "/market",
  "/metal-prices",
  "/calculator",
  "/nearby-stores",
  "/sell",
  "/packages",
  "/about",
  "/get-verified",
  "/support",
  "/legal/terms",
  "/legal/privacy",
];

// Every public page of the live countries, once per language, each with the
// same hreflang versions as the page's own tags
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [site, countries, help] = await Promise.all([
    getSiteUrl(),
    getCountries(),
    getHelpArticles(),
  ]);
  if (!site) return [];

  const live = countries
    .filter((c) => c.status === "live")
    .map((c) => c.code.toLowerCase());
  const url = (path: string, locale: (typeof routing.locales)[number], country: string) =>
    new URL(localizePath(path, locale, country), site).toString();

  // `path` in each of `inCountries`: they are versions of one another
  function entries(
    path: string,
    inCountries: string[],
    lastModified?: string | null,
  ): MetadataRoute.Sitemap {
    const fallback = inCountries.includes(DEFAULT_COUNTRY) ? DEFAULT_COUNTRY : inCountries[0];
    if (!fallback) return [];
    const languages: Record<string, string> = {
      "x-default": url(path, routing.defaultLocale, fallback),
    };
    for (const c of inCountries) {
      for (const l of routing.locales) {
        languages[`${l}-${c.toUpperCase()}`] = url(path, l, c);
      }
    }
    return inCountries.flatMap((c) =>
      routing.locales.map((l) => ({
        url: url(path, l, c),
        ...(lastModified && { lastModified }),
        alternates: { languages },
      })),
    );
  }

  const shared = [
    ...PAGES,
    ...(help?.data ?? []).map((a) => `/support/articles/${encodeURIComponent(a.slug)}`),
  ];

  const perCountry = await Promise.all(
    live.map(async (country) => {
      const [data, catalog] = await Promise.all([
        getSitemapData(country.toUpperCase()),
        getCatalogFor(country),
      ]);
      return { country, data, catalog };
    }),
  );

  // A category page is offered in the countries that have it
  const categories = new Map<string, string[]>();
  const add = (path: string, country: string) =>
    categories.set(path, [...(categories.get(path) ?? []), country]);
  for (const { country, data, catalog } of perCountry) {
    for (const c of catalog.categories) {
      if (c.audience === "merchant") add(`/browse?category=${encodeURIComponent(c.key)}`, country);
    }
    for (const key of data.marketCategories) add(`/market/${encodeURIComponent(key)}`, country);
  }

  const all = [
    ...shared.flatMap((path) => entries(path, live)),
    ...[...categories].flatMap(([path, inCountries]) => entries(path, inCountries)),
    // Stores and listings belong to one country
    ...perCountry.flatMap(({ country, data }) =>
      data.storeSlugs.flatMap((slug) =>
        entries(`/store/${encodeURIComponent(slug)}`, [country]),
      ),
    ),
    ...perCountry.flatMap(({ country, data }) =>
      data.listings.flatMap((l) => entries(`/listing/${l.id}`, [country], l.published_at)),
    ),
  ];
  if (all.length > MAX_URLS) {
    console.error(`[sitemap] ${all.length} URLs: only the first ${MAX_URLS} are listed`);
  }
  return all.slice(0, MAX_URLS);
}
