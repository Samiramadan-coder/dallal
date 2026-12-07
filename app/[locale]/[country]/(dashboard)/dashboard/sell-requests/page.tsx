import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { requireStore } from "@/lib/store-session";
import SectionPlaceholder from "@/components/account/section-placeholder";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard.pages.sellRequests");
  return { title: t("title") };
}

export default async function Page() {
  await requireStore();
  return <SectionPlaceholder area="Dashboard" section="sellRequests" />;
}
