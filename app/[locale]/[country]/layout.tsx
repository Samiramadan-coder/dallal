import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getCountries } from "@/lib/api/global";
import { DEFAULT_COUNTRY, isCountrySegment } from "@/lib/country";
import { localizePath, PATHNAME_HEADER, splitPath } from "@/lib/auth-routes";
import ComingSoonView from "@/components/shared/coming-soon-view";
import CountrySuggestion from "@/components/shared/country-suggestion";
import { CountriesProvider } from "@/providers/countries";
import { getMetalPrices } from "@/lib/api/prices";
import { MetalPricesProvider } from "@/providers/metal-prices";

type Props = {
  children: React.ReactNode;
  params: Promise<{ country: string }>;
};

// canonical + hreflang for every page: tells search engines this page exists
// per language and country (en-SA, ar-SA, en-AE…) and which one is which
export async function generateMetadata({
  params,
}: Omit<Props, "children">): Promise<Metadata> {
  const [{ country }, locale, countries, requestHeaders] = await Promise.all([
    params,
    getLocale(),
    getCountries(),
    headers(),
  ]);

  // Current page without locale, country or query: "/ar/sa/browse?x=1" → "/browse"
  const current = requestHeaders.get(PATHNAME_HEADER) ?? "/";
  const { pathname } = splitPath(current.split("?")[0]);

  const languages: Record<string, string> = {};
  for (const c of countries.filter((c) => c.status === "live")) {
    for (const l of routing.locales) {
      languages[`${l}-${c.code.toUpperCase()}`] = localizePath(
        pathname,
        l,
        c.code.toLowerCase(),
      );
    }
  }
  languages["x-default"] = localizePath(
    pathname,
    routing.defaultLocale,
    DEFAULT_COUNTRY,
  );

  // Coming-soon countries have no listings of their own yet: keep them out of
  // search results until they open
  const isLive = countries.some(
    (c) => c.code.toLowerCase() === country && c.status === "live",
  );

  return {
    ...(countries.length > 0 && !isLive && { robots: { index: false } }),
    alternates: {
      canonical: localizePath(pathname, locale, country),
      languages,
    },
  };
}

export default async function CountryLayout({ children, params }: Props) {
  const { country } = await params;
  // Stray requests (e.g. /.well-known/...) land here as a "country"
  if (!isCountrySegment(country)) notFound();
  const [countries, metalPrices] = await Promise.all([
    getCountries(),
    getMetalPrices(country),
  ]);

  // Only live countries have pages. If the countries API is down
  // (empty list), keep the site up instead of answering 404 everywhere
  const isLive = countries.some(
    (c) => c.code.toLowerCase() === country && c.status === "live",
  );
  // A coming-soon country is browsed like a live one, with a waitlist bar
  // (Apidog: only ID checks, listings and sell requests are refused there);
  // anything else is not a country we know (DH-170)
  const comingSoon =
    countries.length > 0 && !isLive
      ? countries.find(
          (c) => c.code.toLowerCase() === country && c.status === "coming_soon",
        )
      : undefined;
  if (countries.length > 0 && !isLive && !comingSoon) notFound();

  return (
    <CountriesProvider countries={countries}>
      <MetalPricesProvider prices={metalPrices}>
        {children}
        {comingSoon ? (
          <ComingSoonView country={comingSoon} />
        ) : (
          <CountrySuggestion code={country} countries={countries} />
        )}
      </MetalPricesProvider>
    </CountriesProvider>
  );
}
