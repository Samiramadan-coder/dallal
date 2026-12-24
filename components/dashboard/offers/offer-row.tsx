import { MessageCircle } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import OfferStatusBadge from "@/components/account/offers/status-badge";
import DealPanel from "@/components/account/offers/deal-panel";
import { offerTimeLeft } from "@/components/account/offers/offer-rules";
import { cardClass } from "@/components/account/profile/styles";
import { StaggerItem } from "@/components/motion/stagger";
import RequestPhoto from "@/components/sell-requests/photo";
import { Link } from "@/i18n/navigation";
import { unitsText } from "@/lib/offer-amount";
import type { ListingDeal } from "@/types/deal";
import type { ListingMode } from "@/types/listing";
import type { ListingOffer } from "@/types/listing-offer";
import StoreOfferActions from "./offer-actions";

// deal: once the offer was accepted, when it could be loaded
export default async function StoreOfferRow({
  offer,
  deal,
  canAct,
  mode = "store",
}: {
  offer: ListingOffer;
  deal?: ListingDeal;
  canAct: boolean;
  // "personal": a person's offer on their own listing
  mode?: ListingMode;
}) {
  const [t, tu, locale] = await Promise.all([
    getTranslations("Dashboard.offers"),
    getTranslations("OfferAmount"),
    getLocale(),
  ]);
  // Several pieces: what the other deals hold, so the store knows it can
  // still accept (DH-164)
  const stock =
    typeof offer.listing.available_quantity === "number" &&
    offer.listing.available_quantity + (offer.listing.reserved_quantity ?? 0) > 1
      ? { available: offer.listing.available_quantity, reserved: offer.listing.reserved_quantity ?? 0 }
      : null;
  const units = unitsText(tu, locale, { amount: offer.amount, quantity: offer.quantity, unit: offer.unit_amount });
  const { listing, buyer } = offer;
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
          {[buyer?.name ?? t("anonymousBuyer"), listing.price && t("asking", { price: listing.price.formatted })]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {stock && (
          <p className="mt-1 text-xs font-semibold text-[#1B6B4A]">{t("stock", stock)}</p>
        )}
        {offer.note && <p className="mt-2 text-sm italic text-muted-foreground">“{offer.note}”</p>}
        {offer.status === "pending" && (
          <p className="mt-2 text-xs font-bold text-[#1B6B4A]">{t(offer.your_turn ? "yourTurn" : "theirTurn")}</p>
        )}
        {offer.chat_thread_id && (
          <Link
            href={`${mode === "store" ? "/dashboard" : "/account"}/messages?thread=${offer.chat_thread_id}`}
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#1B6B4A] hover:underline"
          >
            <MessageCircle className="size-3.5" aria-hidden />
            {t("chat")}
          </Link>
        )}
      </div>

      <div className="text-end">
        <p className="text-xs text-muted-foreground">
          {t(offer.last_by === "seller" ? "yourAmount" : "amount")}
        </p>
        <p className="text-xl font-bold text-[#0F4A31] ltr:font-playfair">{offer.amount.formatted}</p>
        {units && <p className="text-xs font-semibold text-[#4A4840]">{units}</p>}
        {offer.vs_price && <p className="max-w-52 text-xs text-muted-foreground">{offer.vs_price.text}</p>}
      </div>

      {canAct && <StoreOfferActions offer={offer} mode={mode} />}
      {deal && <DealPanel deal={deal} side="seller" canAct={canAct} mode={mode} />}
    </StaggerItem>
  );
}
