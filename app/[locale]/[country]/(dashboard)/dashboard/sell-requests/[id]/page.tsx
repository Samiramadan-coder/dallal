import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import AccountPageHeader from "@/components/account/page-header";
import DealCard from "@/components/account/sell-requests/detail/deal-card";
import RequestSummary from "@/components/account/sell-requests/detail/request-summary";
import StatusBadge from "@/components/account/sell-requests/status-badge";
import { sellRequestTitle, timeLeft } from "@/components/account/sell-requests/summary";
import OfferPanel from "@/components/dashboard/sell-requests/offer-panel";
import { Link } from "@/i18n/navigation";
import { getStoreSellRequest } from "@/lib/api/store-sell-requests";
import { requireStore } from "@/lib/store-session";
import { hasRole, OFFER_MAKERS } from "@/types/my-store";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard.pages.sellRequests");
  return { title: t("title"), robots: { index: false } };
}

export default async function Page({ params }: Props) {
  const [{ store }, { id: rawId }] = await Promise.all([requireStore(), params]);
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [t, ts, request] = await Promise.all([
    getTranslations("Dashboard.sellRequests"),
    getTranslations("Account.sellRequests"),
    getStoreSellRequest(store.id, id),
  ]);
  if (request === null) notFound();
  if (!request) return <AccountLoadError message={t("loadError")} />;

  const left = timeLeft(request);

  return (
    <div>
      <Link
        href="/dashboard/sell-requests"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B6B4A] hover:underline"
      >
        <ArrowLeft className="size-3.5 rtl:rotate-180" />
        {t("back")}
      </Link>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <StatusBadge status={request.status} label={request.status_label} />
        {left && <span className="text-xs text-muted-foreground">{ts("timeLeft", left)}</span>}
      </div>
      <AccountPageHeader
        eyebrow={store.name}
        title={sellRequestTitle(request)}
        description={`${request.category_name} · ${request.city.name}`}
      />

      <div className="flex flex-col gap-5">
        <RequestSummary request={request} audience="store" />
        {request.deal && <DealCard deal={request.deal} side="store" />}
        <OfferPanel request={request} canOffer={hasRole(store.role, OFFER_MAKERS)} />
      </div>
    </div>
  );
}
