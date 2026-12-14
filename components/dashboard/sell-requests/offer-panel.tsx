import { getTranslations } from "next-intl/server";

import { cardClass } from "@/components/account/profile/styles";
import { noticeClass } from "@/components/listing-form/styles";
import Swap from "@/components/motion/swap";
import type { SellInboxRequest } from "@/types/sell-request";
import MyOffer from "./my-offer";
import OfferForm from "./offer-form";

// The store's side of the request: its offer, or the form to make one
export default async function OfferPanel({
  request,
  canOffer,
}: {
  request: SellInboxRequest;
  // Viewers can't send offers
  canOffer: boolean;
}) {
  const t = await getTranslations("Dashboard.sellRequests.offer");
  const open = request.status === "open";
  // A withdrawn offer is sent again like a new one
  const offer = request.my_offer && request.my_offer.status !== "withdrawn" ? request.my_offer : null;
  // Sending or withdrawing refreshes the page: the panel cross-fades between them
  const view = offer ? `offer-${offer.id}` : !open ? "closed" : !canOffer ? "viewer" : "form";

  return (
    <section className={cardClass}>
      <Swap id={view}>
        <h2 className="mb-5 text-lg font-bold text-foreground ltr:font-playfair">
          {t(offer ? "mine" : "title")}
        </h2>
        {offer ? (
          <MyOffer
            requestId={request.id}
            offer={offer}
            goldValue={request.estimate}
            editable={open && canOffer && offer.status === "active"}
          />
        ) : !open ? (
          <p className="text-sm text-muted-foreground">{t("closed")}</p>
        ) : !canOffer ? (
          <p className={noticeClass}>{t("viewer")}</p>
        ) : (
          <OfferForm
            requestId={request.id}
            currency={request.estimate?.currency ?? request.expected_price?.currency ?? null}
            goldValue={request.estimate}
          />
        )}
      </Swap>
    </section>
  );
}
