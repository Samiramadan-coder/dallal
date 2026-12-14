import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import OfferStatusTabs, { OFFER_STATUSES } from "@/components/account/offers/status-tabs";
import AccountPageHeader from "@/components/account/page-header";
import StoreOfferRow from "@/components/dashboard/offers/offer-row";
import Pagination from "@/components/reusable/pagination";
import { getStoreOffers } from "@/lib/api/offers";
import { requireStore } from "@/lib/store-session";
import { hasRole, LISTING_EDITORS } from "@/types/my-store";

type Props = { searchParams: Promise<{ page?: string; status?: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard.pages.offers");
  return { title: t("title") };
}

// /dashboard/offers: offers buyers made on the store's pieces
export default async function Page({ searchParams }: Props) {
  const [{ store }, params] = await Promise.all([requireStore(), searchParams]);
  const page = Number(params.page);
  const status = OFFER_STATUSES.find((item) => item === params.status);
  const [tp, t, offers] = await Promise.all([
    getTranslations("Dashboard.pages.offers"),
    getTranslations("Dashboard.offers"),
    getStoreOffers({ status, page: Number.isInteger(page) && page > 1 ? page : undefined }),
  ]);
  // Viewers only read; the actions check it again
  const canAct = hasRole(store.role, LISTING_EDITORS);

  return (
    <div>
      <AccountPageHeader eyebrow={store.name} title={tp("title")} description={tp("description")} />
      <OfferStatusTabs current={status} basePath="/dashboard/offers" />

      {!offers ? (
        <AccountLoadError message={t("loadError")} />
      ) : offers.data.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center text-sm text-muted-foreground">
          {t(status ? "emptyStatus" : "empty")}
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {offers.data.map((offer) => (
              <StoreOfferRow key={offer.id} offer={offer} canAct={canAct} />
            ))}
          </ul>
          <Pagination page={offers.meta.current_page} lastPage={offers.meta.last_page} />
        </>
      )}
    </div>
  );
}
