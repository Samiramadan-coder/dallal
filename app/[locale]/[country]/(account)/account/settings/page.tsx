import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getCountries } from "@/lib/api/global";
import AccountPageHeader from "@/components/account/page-header";
import LanguageSetting from "@/components/account/settings/language-setting";
import BrowseCountrySetting from "@/components/account/settings/browse-country-setting";
import NotificationPreferences from "@/components/account/settings/notification-preferences";
import { getNotificationPreferences } from "@/lib/api/notifications";
import DataExport from "@/components/account/settings/data-export";
import SignOutEverywhere from "@/components/account/settings/sign-out-everywhere";
import ChangePassword from "@/components/account/profile/change-password";
import DeleteAccount from "@/components/account/profile/delete-account";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account.pages.settings");
  return { title: t("title") };
}

export default async function Page() {
  const [t, countries, notificationPreferences] = await Promise.all([
    getTranslations("Account.pages.settings"),
    getCountries(),
    getNotificationPreferences(),
  ]);

  return (
    <div>
      <AccountPageHeader title={t("title")} description={t("description")} />

      <div className="space-y-5 md:space-y-6">
        <LanguageSetting />
        <BrowseCountrySetting countries={countries} />
        <NotificationPreferences initial={notificationPreferences} />
        <ChangePassword />
        <SignOutEverywhere />
        <DataExport />
        <DeleteAccount />
      </div>
    </div>
  );
}
