import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import AccountPageHeader from "@/components/account/page-header";
import CancelRequest from "@/components/account/sell-requests/detail/cancel-request";
import DealCard from "@/components/account/sell-requests/detail/deal-card";
import OffersList from "@/components/account/sell-requests/detail/offers-list";
import RequestSummary from "@/components/account/sell-requests/detail/request-summary";
import StatusBadge from "@/components/account/sell-requests/status-badge";
import { sellRequestTitle, timeLeft } from "@/components/account/sell-requests/summary";
import { Link } from "@/i18n/navigation";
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

  const left = timeLeft(request);
  const cancellable =
    request.status === "under_review" ||
    request.status === "open" ||
    (request.status === "offer_chosen" && !request.deal?.purchased_at);
  // Offers only exist once the request reached the stores
  const reachedStores = !!request.opened_at;

  return (
    <div>
      <Link
        href="/account/sell-requests"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B6B4A] hover:underline"
      >
        <ArrowLeft className="size-3.5 rtl:rotate-180" />
        {t("detail.back")}
      </Link>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <StatusBadge status={request.status} label={request.status_label} />
        {left && <span className="text-xs text-muted-foreground">{t("timeLeft", left)}</span>}
      </div>
      <AccountPageHeader
        title={sellRequestTitle(request)}
        description={`${request.category_name} · ${request.city.name}`}
      />

      <div className="flex flex-col gap-5">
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
      </div>
    </div>
  );
}
