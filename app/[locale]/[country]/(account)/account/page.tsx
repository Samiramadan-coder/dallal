import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/session";
import AccountPageHeader from "@/components/account/page-header";
import OverviewStats from "@/components/account/overview/stats";
import LatestPriceDrops from "@/components/account/overview/price-drops";
import RecentActivity from "@/components/account/overview/recent-activity";
import RecentlyViewed from "@/components/account/overview/recently-viewed";
import OffersCta from "@/components/account/overview/offers-cta";
import StoreInvitations from "@/components/account/overview/store-invitations";
import { getMyStoreInvitations } from "@/lib/api/my-store";
import { getAlerts, getSavedListings } from "@/lib/api/saved";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account.overview");
  return { title: t("title") };
}

export default async function Page() {
  const [t, user, invitations, saved, alerts] = await Promise.all([
    getTranslations("Account.overview"),
    getCurrentUser(),
    getMyStoreInvitations(),
    // Price drops are counted among the latest 100 saved
    getSavedListings(1, 100),
    getAlerts(),
  ]);
  const drops =
    saved?.data.filter((l) => l.price_change?.direction === "down") ?? [];
  const firstName = user?.name.split(" ")[0] ?? "";

  return (
    <div>
      <AccountPageHeader title={t("title")} description={t("description")} />

      <p className="text-sm text-foreground/80 -mt-2 mb-6">
        {t.rich("welcome", {
          name: firstName,
          b: (chunks) => (
            <b className="font-semibold text-foreground">{chunks}</b>
          ),
        })}
      </p>

      <div className="space-y-5 md:space-y-6">
        {invitations.length > 0 && <StoreInvitations invitations={invitations} />}
        <OverviewStats
          user={user}
          saved={saved?.meta.total ?? null}
          priceDrops={saved ? drops.length : null}
          activeAlerts={alerts?.filter((a) => a.is_active).length ?? null}
        />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 md:gap-6">
          <LatestPriceDrops drops={drops} />
          <RecentActivity />
        </div>

        <RecentlyViewed />

        <OffersCta />
      </div>
    </div>
  );
}
