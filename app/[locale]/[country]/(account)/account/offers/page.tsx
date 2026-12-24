import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import OfferRow from "@/components/account/offers/offer-row";
import OfferSideTabs from "@/components/account/offers/side-tabs";
import StoreOfferRow from "@/components/dashboard/offers/offer-row";
import OfferStatusTabs, { OFFER_STATUSES } from "@/components/account/offers/status-tabs";
import AccountPageHeader from "@/components/account/page-header";
import Reveal from "@/components/motion/reveal";
import { Stagger } from "@/components/motion/stagger";
import Pagination from "@/components/reusable/pagination";
import { Link } from "@/i18n/navigation";
import { getListingDeals } from "@/lib/api/deals";
import { dealIds, getMyOffers } from "@/lib/api/offers";

type Props = { searchParams: Promise<{ page?: string; status?: string; side?: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account.pages.offers");
  return { title: t("title") };
}

export default async function Page({ searchParams }: Props) {
  const params = await searchParams;
  const page = Number(params.page);
  const status = OFFER_STATUSES.find((item) => item === params.status);
  const received = params.side === "received";
  const [t, tPage, offers] = await Promise.all([
    getTranslations("Account.offers"),
    getTranslations("Account.pages.offers"),
    getMyOffers({
      status,
      page: Number.isInteger(page) && page > 1 ? page : undefined,
      side: received ? "received" : "sent",
    }),
  ]);
  // The accepted offers' deals: reserved, sold, confirmed
  const deals = await getListingDeals("personal", dealIds(offers?.data), received ? "seller" : "buyer");
  const listKey = `${received ? "received" : "sent"}-${status ?? "all"}`;

  return (
    <div>
      <Reveal onMount>
        <AccountPageHeader
          title={tPage("title")}
          description={tPage(received ? "receivedDescription" : "description")}
        />
      </Reveal>
      <Reveal onMount delay={0.05}>
        <OfferSideTabs current={received ? "received" : "sent"} />
        <OfferStatusTabs current={status} side={received ? "received" : undefined} />
      </Reveal>

      {!offers ? (
        <AccountLoadError message={t("loadError")} />
      ) : offers.data.length === 0 ? (
        <Reveal
          key={listKey}
          onMount
          delay={0.08}
          className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center"
        >
          <p className="mb-4 text-sm text-muted-foreground">
            {t(status ? "emptyStatus" : received ? "emptyReceived" : "empty")}
          </p>
          {received ? (
            <Link href="/account/listings" className="text-sm font-bold text-[#1B6B4A] hover:underline">
              {t("myListings")}
            </Link>
          ) : (
            <Link href="/browse" className="text-sm font-bold text-[#1B6B4A] hover:underline">
              {t("browse")}
            </Link>
          )}
        </Reveal>
      ) : (
        <>
          {/* A new tab cascades its own list in */}
          <Stagger key={listKey} className="flex flex-col gap-3">
            {offers.data.map((offer) => {
              const deal = offer.deal_id ? deals.get(offer.deal_id) : undefined;
              return received ? (
                <StoreOfferRow key={offer.id} offer={offer} deal={deal} canAct mode="personal" />
              ) : (
                <OfferRow key={offer.id} offer={offer} deal={deal} />
              );
            })}
          </Stagger>
          <Pagination page={offers.meta.current_page} lastPage={offers.meta.last_page} />
        </>
      )}
    </div>
  );
}
