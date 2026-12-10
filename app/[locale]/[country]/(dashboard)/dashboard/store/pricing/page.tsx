import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { requireStore } from "@/lib/store-session";
import { STORE_EDITORS } from "@/types/my-store";
import { getCountries } from "@/lib/api/global";
import { getCategories } from "@/lib/api/catalog";
import { getMakingDefaults, getStoreCollections } from "@/lib/api/my-store";
import MakingDefaults from "@/components/store-settings/making-defaults";
import Collections from "@/components/store-settings/collections";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard.storeSettings.tabs");
  return { title: t("pricing") };
}

// /dashboard/store/pricing: usual making charges and featured collections
export default async function Page() {
  const { store } = await requireStore(STORE_EDITORS);
  const [defaults, collections, categories, countries] = await Promise.all([
    getMakingDefaults(store.id),
    getStoreCollections(store.id),
    getCategories("merchant"),
    getCountries(),
  ]);
  const currency =
    countries.find((c) => c.code.toUpperCase() === store.country.toUpperCase())?.currency ?? "";

  return (
    <div className="flex flex-col gap-5">
      <MakingDefaults
        defaults={defaults}
        categories={categories.map(({ key, name, types }) => ({ key, name, types }))}
        currency={currency}
      />
      <Collections collections={collections} />
    </div>
  );
}
