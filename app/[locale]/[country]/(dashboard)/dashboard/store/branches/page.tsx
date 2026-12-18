import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { requireStore } from "@/lib/store-session";
import { STORE_EDITORS } from "@/types/my-store";
import { getCities } from "@/lib/api/global";
import { getMyStoreSettings } from "@/lib/api/my-store";
import BranchList from "@/components/store-settings/branch-list";
import LoadError from "@/components/store-settings/load-error";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard.storeSettings.branches");
  return { title: t("title") };
}

// /dashboard/store/branches: every branch, with our team's review status
export default async function Page() {
  const { store } = await requireStore(STORE_EDITORS);
  const settings = await getMyStoreSettings(store.id);
  if (!settings) return <LoadError />;

  // Branches are in the store's country only
  const cities = await getCities(settings.country);
  return <BranchList branches={settings.all_branches} cities={cities} />;
}
