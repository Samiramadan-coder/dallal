import { MessageCircle } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { cardClass } from "@/components/account/profile/styles";
import { StaggerItem } from "@/components/motion/stagger";
import RequestPhoto from "@/components/sell-requests/photo";
import { Link } from "@/i18n/navigation";
import { unitsText } from "@/lib/offer-amount";
import type { ListingDeal } from "@/types/deal";
import type { ListingOffer } from "@/types/listing-offer";
import DealPanel from "./deal-panel";
import OfferActions from "./offer-actions";
import OfferStatusBadge from "./status-badge";
import { offerTimeLeft } from "./offer-rules";

// deal: once the offer was accepted, when it could be loaded
export default async function OfferRow({ offer, deal }: { offer: ListingOffer; deal?: ListingDeal }) {
  const [t, tu, locale] = await Promise.all([
    getTranslations("Account.offers"),
    getTranslations("OfferAmount"),
    getLocale(),
  ]);
  const units = unitsText(tu, locale, { amount: offer.amount, quantity: offer.quantity, unit: offer.unit_amount });
  const { listing, seller } = offer;
  const left = offerTimeLeft(offer);

  return (
    <StaggerItem className={`${cardClass} flex flex-wrap items-start gap-4`}>
      <RequestPhoto src={listing.cover_url ?? undefined} alt="" className="size-20" />

      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2">
          <OfferStatusBadge status={offer.status} label={offer.status_label} />
          {left && <span className="text-xs text-muted-foreground">{t("timeLeft", left)}</span>}
        </p>
        <Link
          href={`/listing/${listing.id}`}
          className="mt-1.5 block truncate text-base font-bold text-foreground hover:underline ltr:font-playfair"
        >
          {listing.title}
        </Link>
        <p className="text-xs text-muted-foreground">
          {[seller?.name, listing.price && t("asking", { price: listing.price.formatted })].filter(Boolean).join(" · ")}
        </p>
        {offer.note && <p className="mt-2 text-sm italic text-muted-foreground">“{offer.note}”</p>}
        {offer.status === "pending" && (
          <p className="mt-2 text-xs font-bold text-[#1B6B4A]">{t(offer.your_turn ? "yourTurn" : "theirTurn")}</p>
        )}
        {offer.chat_thread_id && (
          <Link
            href={`/account/messages?thread=${offer.chat_thread_id}`}
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#1B6B4A] hover:underline"
          >
            <MessageCircle className="size-3.5" aria-hidden />
            {t("chat")}
          </Link>
        )}
      </div>

      <div className="text-end">
        {/* On the seller's counter, the amount is theirs, not the buyer's */}
        <p className="text-xs text-muted-foreground">
          {t(offer.your_turn ? "theirAmount" : "amount")}
        </p>
        <p className="text-xl font-bold text-[#0F4A31] ltr:font-playfair">{offer.amount.formatted}</p>
        {units && <p className="text-xs font-semibold text-[#4A4840]">{units}</p>}
        {offer.vs_price && <p className="max-w-52 text-xs text-muted-foreground">{offer.vs_price.text}</p>}
      </div>

      <OfferActions offer={offer} />
      {deal && <DealPanel deal={deal} side="buyer" />}
    </StaggerItem>
  );
}
