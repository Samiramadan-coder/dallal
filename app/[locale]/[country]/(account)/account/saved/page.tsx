import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getFollowedStores } from "@/lib/api/stores";
import AccountPageHeader from "@/components/account/page-header";
import FollowedStores from "@/components/account/saved/followed-stores";
import FollowedFeed from "@/components/account/saved/followed-feed";
import SavedListings from "@/components/account/saved/saved-listings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account.pages.saved");
  return { title: t("title") };
}

// Saved listings and the followed stores, with their newest listings
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const [t, stores, query] = await Promise.all([
    getTranslations("Account.pages.saved"),
    getFollowedStores(),
    searchParams,
  ]);
  const page = Math.max(1, Math.trunc(Number(query.page)) || 1);

  return (
    <div className="flex flex-col gap-8">
      <AccountPageHeader title={t("title")} description={t("description")} />

      <SavedListings page={page} />
      <FollowedStores stores={stores} />
      <FollowedFeed />
    </div>
  );
}
