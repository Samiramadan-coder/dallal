import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getPortfolio } from "@/lib/api/portfolio";
import AccountPageHeader from "@/components/account/page-header";
import Portfolio from "@/components/account/portfolio/portfolio";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account.pages.portfolio");
  return { title: t("title") };
}

export default async function Page() {
  const [t, portfolio] = await Promise.all([
    getTranslations("Account.pages.portfolio"),
    getPortfolio(),
  ]);

  return (
    <div>
      <AccountPageHeader title={t("title")} description={t("description")} />
      <Portfolio data={portfolio} />
    </div>
  );
}
