import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Hero from "@/components/browse/hero";
import { getCatalog } from "@/lib/api/catalog";
import { getSelectedCountry } from "@/lib/api/selected-country";
import NearbyStores from "@/components/nearby-stores/nearby-stores";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NearbyStores.meta");
  return { title: t("title"), description: t("description") };
}

export default async function Page() {
  const [catalog, country] = await Promise.all([
    getCatalog(),
    getSelectedCountry(),
  ]);

  // Store categories, as on /browse (the individual market's live on /market)
  const categories = catalog.categories
    .filter((category) => category.audience === "merchant")
    .map(({ key, name }) => ({ key, name }));

  return (
    <div className="min-h-screen bg-card-foreground">
      <Hero />
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10">
        <NearbyStores categories={categories} country={country?.name ?? ""} />
      </div>
    </div>
  );
}
