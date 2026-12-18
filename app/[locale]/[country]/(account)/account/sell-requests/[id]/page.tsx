import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import CancelRequest from "@/components/account/sell-requests/detail/cancel-request";
import OffersList from "@/components/account/sell-requests/detail/offers-list";
import RevealStack from "@/components/motion/reveal-stack";
import DealCard from "@/components/sell-requests/deal-card";
import RequestHeader from "@/components/sell-requests/request-header";
import RequestSummary from "@/components/sell-requests/request-summary";
import { getSellOffers, getSellRequest } from "@/lib/api/sell-requests";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account.pages.sellRequests");
  return { title: t("title") };
}

export default async function Page({ params }: Props) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [t, request, offers] = await Promise.all([
    getTranslations("Account.sellRequests"),
    getSellRequest(id),
    getSellOffers(id),
  ]);
  if (request === null) notFound();
  if (!request) return <AccountLoadError message={t("loadError")} />;

  const cancellable =
    request.status === "under_review" ||
    request.status === "open" ||
    (request.status === "offer_chosen" && !request.deal?.purchased_at);
  // Offers only exist once the request reached the stores
  const reachedStores = !!request.opened_at;

  return (
    <div>
      <RequestHeader request={request} back={{ href: "/account/sell-requests", label: t("detail.back") }} />

      <RevealStack className="flex flex-col gap-6">
        {request.status === "rejected" && request.reject_reason && (
          <AccountLoadError message={t("reason", { reason: request.reject_reason })} />
        )}
        <RequestSummary request={request} />
        {request.deal && <DealCard deal={request.deal} />}
        {reachedStores &&
          (offers ? (
            <OffersList
              requestId={request.id}
              offers={offers}
              goldValue={request.estimate?.amount ?? null}
              open={request.status === "open"}
            />
          ) : (
            <AccountLoadError message={t("offers.loadError")} />
          ))}
        {cancellable && <CancelRequest requestId={request.id} />}
      </RevealStack>
    </div>
  );
}
