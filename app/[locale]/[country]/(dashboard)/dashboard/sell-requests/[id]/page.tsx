import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import EarlyAccessBadge from "@/components/dashboard/sell-requests/early-access-badge";
import OfferPanel from "@/components/dashboard/sell-requests/offer-panel";
import RevealStack from "@/components/motion/reveal-stack";
import DealCard from "@/components/sell-requests/deal-card";
import RequestHeader from "@/components/sell-requests/request-header";
import RequestSummary from "@/components/sell-requests/request-summary";
import { getMySubscription } from "@/lib/api/billing";
import { getMyStoreSettings } from "@/lib/api/my-store";
import { getStoreSellRequest } from "@/lib/api/store-sell-requests";
import { requireStore } from "@/lib/store-session";
import { hasRole, OFFER_MAKERS } from "@/types/my-store";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard.pages.sellRequests");
  return { title: t("title"), robots: { index: false } };
}

// The store's approved branches, where the seller can bring the piece
async function appointmentBranches(storeId: number) {
  const settings = await getMyStoreSettings(storeId);
  return (settings?.all_branches ?? [])
    .filter((branch) => branch.status === "approved")
    .map(({ id, name, address }) => ({ id, name, address }));
}

export default async function Page({ params }: Props) {
  const [{ store }, { id: rawId }] = await Promise.all([requireStore(), params]);
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const canOffer = hasRole(store.role, OFFER_MAKERS);

  const [t, request, subscription] = await Promise.all([
    getTranslations("Dashboard.sellRequests"),
    getStoreSellRequest(store.id, id),
    getMySubscription(store.id),
  ]);
  if (request === null) notFound();
  if (!request) return <AccountLoadError message={t("loadError")} />;
  // Only needed to set the visit, before the final price
  const branches =
    canOffer && request.deal && !request.deal.price_set_at ? await appointmentBranches(store.id) : [];

  return (
    <div>
      <RequestHeader
        request={request}
        eyebrow={store.name}
        back={{ href: "/dashboard/sell-requests", label: t("back") }}
        badge={
          <EarlyAccessBadge request={request} headStart={subscription?.limits.sell_request_head_start_minutes} />
        }
      />

      <RevealStack className="flex flex-col gap-6">
        <RequestSummary request={request} audience="store" />
        {request.deal && <DealCard deal={request.deal} side="store" canAct={canOffer} branches={branches} />}
        <OfferPanel request={request} canOffer={canOffer} />
      </RevealStack>
    </div>
  );
}
