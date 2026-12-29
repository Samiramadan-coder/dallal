import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";

import AccountPageHeader from "@/components/account/page-header";
import LatestSellRequests from "@/components/dashboard/overview/latest-sell-requests";
import PendingOffers from "@/components/dashboard/overview/pending-offers";
import Performance from "@/components/dashboard/overview/performance";
import PlanStrip from "@/components/dashboard/overview/plan-strip";
import StoreStats from "@/components/dashboard/overview/stats";
import { Link } from "@/i18n/navigation";
import { getChatUnreadTotals } from "@/lib/api/chats";
import { getMyListings } from "@/lib/api/listings";
import { getStoreOffers } from "@/lib/api/offers";
import { getStoreInbox } from "@/lib/api/store-sell-requests";
import { requireStore } from "@/lib/store-session";
import { hasRole, LISTING_EDITORS, OWNER_ONLY, STORE_EDITORS } from "@/types/my-store";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard.pages.overview");
  return { title: t("title") };
}

// /dashboard: what waits for the store, how it did lately and its plan,
// each as the user's role allows
export default async function Page() {
  const { store } = await requireStore();
  const [t, to, listings, offers, inbox, unread] = await Promise.all([
    getTranslations("Dashboard.pages.overview"),
    getTranslations("Dashboard.overview"),
    getMyListings("store"),
    getStoreOffers({ status: "pending" }),
    getStoreInbox(store.id),
    getChatUnreadTotals(),
  ]);
  const newRequests = inbox?.data.filter((request) => request.is_new).length ?? null;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-x-6">
        <AccountPageHeader eyebrow={store.name} title={t("title")} description={t("description")} />
        {hasRole(store.role, LISTING_EDITORS) && (
          <Link
            href="/dashboard/listings/new"
            className="mb-7 inline-flex h-11 items-center gap-2 rounded-xl bg-[#0F4A31] px-5 text-sm font-bold text-white hover:opacity-90"
          >
            <Plus aria-hidden className="size-4" />
            {to("addListing")}
          </Link>
        )}
      </div>

      <div className="space-y-5 md:space-y-6">
        <StoreStats
          counts={{
            listings: listings.counts.active ?? null,
            offers: offers?.meta.total ?? null,
            sellRequests: newRequests,
            messages: unread?.store ?? null,
          }}
          moreSellRequests={Boolean(newRequests) && (inbox?.meta?.last_page ?? 1) > 1}
        />
        <div className="grid grid-cols-1 gap-5 md:gap-6 xl:grid-cols-2">
          <PendingOffers offers={offers} />
          <LatestSellRequests inbox={inbox} />
        </div>
        {hasRole(store.role, STORE_EDITORS) && <Performance storeId={store.id} />}
        {hasRole(store.role, OWNER_ONLY) && <PlanStrip storeId={store.id} />}
      </div>
    </div>
  );
}
