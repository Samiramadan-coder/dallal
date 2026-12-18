import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getFollowedStores } from "@/lib/api/stores";
import { getSavedListings } from "@/lib/api/saved";
import AccountPageHeader from "@/components/account/page-header";
import FollowedStores from "@/components/account/saved/followed-stores";
import FollowedFeed from "@/components/account/saved/followed-feed";
import SavedListings from "@/components/account/saved/saved-listings";
import SavedTabs from "@/components/account/saved/saved-tabs";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account.pages.saved");
  return { title: t("title") };
}

// Saved listings, or (?tab=stores) the followed stores with their newest
// listings
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; tab?: string }>;
}) {
  const query = await searchParams;
  const tab = query.tab === "stores" ? "stores" : "listings";
  const page = Math.max(1, Math.trunc(Number(query.page)) || 1);

  const [t, stores, saved] = await Promise.all([
    getTranslations("Account.pages.saved"),
    getFollowedStores(),
    getSavedListings(tab === "listings" ? page : 1),
  ]);

  return (
    <div>
      <AccountPageHeader title={t("title")} description={t("description")} />
      <SavedTabs tab={tab} listings={saved?.meta.total ?? null} stores={stores.length} />

      {tab === "listings" ? (
        <SavedListings saved={saved} />
      ) : (
        <div className="flex flex-col gap-8">
          <FollowedStores stores={stores} />
          <FollowedFeed />
        </div>
      )}
    </div>
  );
}
