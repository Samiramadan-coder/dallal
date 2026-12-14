import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import OfferPanel from "@/components/dashboard/sell-requests/offer-panel";
import RevealStack from "@/components/motion/reveal-stack";
import DealCard from "@/components/sell-requests/deal-card";
import RequestHeader from "@/components/sell-requests/request-header";
import RequestSummary from "@/components/sell-requests/request-summary";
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

  const [t, request] = await Promise.all([
    getTranslations("Dashboard.sellRequests"),
    getStoreSellRequest(store.id, id),
  ]);
  if (request === null) notFound();
  if (!request) return <AccountLoadError message={t("loadError")} />;

  return (
    <div>
      <RequestHeader
        request={request}
        eyebrow={store.name}
        back={{ href: "/dashboard/sell-requests", label: t("back") }}
      />

      <RevealStack className="flex flex-col gap-6">
        <RequestSummary request={request} audience="store" />
        {request.deal && <DealCard deal={request.deal} side="store" />}
        <OfferPanel request={request} canOffer={hasRole(store.role, OFFER_MAKERS)} />
      </RevealStack>
    </div>
  );
}
