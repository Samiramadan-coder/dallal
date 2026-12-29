import { Tags } from "lucide-react";
import { getTranslations } from "next-intl/server";

import OverviewPanel, { PanelEmpty } from "@/components/account/overview/panel";
import { offerTimeLeft } from "@/components/account/offers/offer-rules";
import type { ListingOfferList } from "@/types/listing-offer";

import WaitingRow from "./waiting-row";

const HREF = "/dashboard/offers?status=pending";

// The latest open offers, the ones waiting for the store's answer first
export default async function PendingOffers({ offers }: { offers: ListingOfferList | null }) {
  const [t, to] = await Promise.all([
    getTranslations("Dashboard.overview.offers"),
    getTranslations("Dashboard.offers"),
  ]);
  const latest = [...(offers?.data ?? [])]
    .sort((a, b) => Number(b.your_turn) - Number(a.your_turn))
    .slice(0, 3);

  return (
    <OverviewPanel title={t("title")} linkLabel={t("all")} href={HREF}>
      {latest.length === 0 ? (
        <PanelEmpty icon={Tags} text={offers ? t("empty") : to("loadError")} />
      ) : (
        <ul className="-mx-2 space-y-1">
          {latest.map((offer) => {
            const left = offerTimeLeft(offer);
            return (
              <WaitingRow
                key={offer.id}
                href={HREF}
                photo={offer.listing.cover_url ?? undefined}
                title={offer.listing.title}
                note={[offer.buyer?.name ?? to("anonymousBuyer"), left && to("timeLeft", left)]
                  .filter(Boolean)
                  .join(" · ")}
                badge={to(offer.your_turn ? "yourTurn" : "theirTurn")}
                amount={offer.amount.formatted}
              />
            );
          })}
        </ul>
      )}
    </OverviewPanel>
  );
}
