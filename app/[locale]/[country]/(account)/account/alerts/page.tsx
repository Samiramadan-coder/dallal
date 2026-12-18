import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import AccountPageHeader from "@/components/account/page-header";
import AlertList from "@/components/account/alerts/alert-list";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account.pages.alerts");
  return { title: t("title") };
}

export default async function Page() {
  const t = await getTranslations("Account.pages.alerts");

  return (
    <div>
      <AccountPageHeader title={t("title")} description={t("description")} />
      <AlertList />
    </div>
  );
}
