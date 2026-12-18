import { cookies } from "next/headers";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { SearchParams } from "nuqs/server";

import Hero from "@/components/browse/hero";
import NearbyStores from "@/components/nearby-stores/nearby-stores";
import { getCatalog } from "@/lib/api/catalog";
import { getLocation } from "@/lib/api/location";
import { getMapBranches } from "@/lib/api/map";
import {
  getCountryCode,
  getSelectedCountry,
  getSelectedCountryCities,
} from "@/lib/api/selected-country";
import { CITY_COOKIE } from "@/lib/home/city-cookie";
import { getMapArea } from "@/lib/map-query";
import { loadNearbyParams } from "@/lib/nearby-stores-params";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NearbyStores.meta");
  return { title: t("title"), description: t("description") };
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [params, catalog, code, country, cities, location, cookieStore] =
    await Promise.all([
      loadNearbyParams(searchParams),
      getCatalog(),
      getCountryCode(),
      getSelectedCountry(),
      getSelectedCountryCities(),
      getLocation(),
      cookies(),
    ]);

  const area = getMapArea({
    params,
    country: code,
    cities,
    location,
    rememberedCity: cookieStore.get(CITY_COOKIE)?.value,
  });
  const branches = await getMapBranches(area.query);

  // Store categories, as on /browse (the individual market's live on /market)
  const categories = catalog.categories
    .filter((category) => category.audience === "merchant")
    .map(({ key, name }) => ({ key, name }));

  return (
    <div className="min-h-screen bg-card-foreground">
      <Hero />
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10">
        <NearbyStores
          categories={categories}
          cities={cities.map(({ id, name }) => ({ id, name }))}
          country={country?.name ?? ""}
          branches={branches}
          view={area.view}
          city={area.city?.name ?? null}
          pickedCity={area.picked ? (area.city?.id ?? null) : null}
          hasLocation={!!location}
          fromUser={area.fromUser}
          outside={area.outside}
        />
      </div>
    </div>
  );
}
