import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { requireStore } from "@/lib/store-session";
import { STORE_EDITORS } from "@/types/my-store";
import { getCountries } from "@/lib/api/global";
import { getMyStoreSettings } from "@/lib/api/my-store";
import ProfileForm from "@/components/store-settings/profile-form";
import AboutForm from "@/components/store-settings/about-form";
import PoliciesForm from "@/components/store-settings/policies-form";
import MediaForm from "@/components/store-settings/media-form";
import LoadError from "@/components/store-settings/load-error";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard.pages.store");
  return { title: t("title") };
}

// /dashboard/store: the store's details, about, policies and pictures
export default async function Page() {
  const { store } = await requireStore(STORE_EDITORS);
  const [settings, countries] = await Promise.all([
    getMyStoreSettings(store.id),
    getCountries(),
  ]);
  if (!settings) return <LoadError />;

  const countryName =
    countries.find((c) => c.code.toUpperCase() === settings.country)?.name ?? settings.country;

  return (
    <div className="flex flex-col gap-5">
      <ProfileForm settings={settings} countryName={countryName} />
      <MediaForm settings={settings} />
      <AboutForm settings={settings} />
      <PoliciesForm settings={settings} />
    </div>
  );
}
