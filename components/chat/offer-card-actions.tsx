"use client";

import { useTranslations } from "next-intl";

import OfferActions from "@/components/account/offers/offer-actions";
import { MAX_COUNTERS, offerTimeLeft } from "@/components/account/offers/offer-rules";
import StoreOfferActions from "@/components/dashboard/offers/offer-actions";
import type { ChatMode } from "@/types/chat";
import type { ListingOffer } from "@/types/listing-offer";

// Under the latest offer card while the offer is open: counters left, time
// left, and the same moves as the offers pages (accept, counter, decline)
export default function OfferCardActions({
  offer,
  mode,
  canSend,
}: {
  offer: ListingOffer;
  mode: ChatMode;
  // false for a viewer of the store
  canSend: boolean;
}) {
  const t = useTranslations("Chat.deal");
  const ta = useTranslations("Account.offers");

  if (offer.status !== "pending" && offer.status !== "held") return null;
  const left = offerTimeLeft(offer);
  const counters = Math.max(0, MAX_COUNTERS - offer.counters[offer.you_are]);
  const answering = offer.status === "pending" && offer.your_turn;

  return (
    <div className="mt-2 flex w-full max-w-[85%] flex-col gap-3 rounded-2xl border border-[#efe8db] bg-white p-3 text-foreground">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {answering && <span className="font-bold text-[#1B6B4A]">{ta("yourTurn")}</span>}
        {answering && <span>{t("countersLeft", { count: counters })}</span>}
        {left && (
          <span suppressHydrationWarning>{ta("timeLeft", left)}</span>
        )}
      </p>
      {canSend &&
        (offer.you_are === "seller" ? (
          <StoreOfferActions offer={offer} mode={mode === "store" ? "store" : "personal"} />
        ) : (
          <OfferActions offer={offer} />
        ))}
    </div>
  );
}
