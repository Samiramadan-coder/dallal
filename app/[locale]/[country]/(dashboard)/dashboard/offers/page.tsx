import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import OfferStatusTabs, { OFFER_STATUSES } from "@/components/account/offers/status-tabs";
import AccountPageHeader from "@/components/account/page-header";
import Reveal from "@/components/motion/reveal";
import { Stagger } from "@/components/motion/stagger";
import StoreOfferRow from "@/components/dashboard/offers/offer-row";
import Pagination from "@/components/reusable/pagination";
import { getListingDeals } from "@/lib/api/deals";
import { dealIds, getStoreOffers } from "@/lib/api/offers";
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
  // The accepted offers' deals: reserved, sold, confirmed
  const deals = await getListingDeals("store", dealIds(offers?.data));
  // Viewers only read; the actions check it again
  const canAct = hasRole(store.role, LISTING_EDITORS);

  return (
    <div>
      <Reveal onMount>
        <AccountPageHeader eyebrow={store.name} title={tp("title")} description={tp("description")} />
      </Reveal>
      <Reveal onMount delay={0.05}>
        <OfferStatusTabs current={status} basePath="/dashboard/offers" />
      </Reveal>

      {!offers ? (
        <AccountLoadError message={t("loadError")} />
      ) : offers.data.length === 0 ? (
        <Reveal
          key={status ?? "all"}
          onMount
          delay={0.08}
          className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center text-sm text-muted-foreground"
        >
          {t(status ? "emptyStatus" : "empty")}
        </Reveal>
      ) : (
        <>
          {/* A new tab cascades its own list in */}
          <Stagger key={status ?? "all"} className="flex flex-col gap-3">
            {offers.data.map((offer) => (
              <StoreOfferRow
                key={offer.id}
                offer={offer}
                deal={offer.deal_id ? deals.get(offer.deal_id) : undefined}
                canAct={canAct}
              />
            ))}
          </Stagger>
          <Pagination page={offers.meta.current_page} lastPage={offers.meta.last_page} />
        </>
      )}
    </div>
  );
}
