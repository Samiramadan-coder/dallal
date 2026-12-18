"use client";

import { Star } from "lucide-react";
import { useTranslations } from "next-intl";

import { cardClass, submitClass } from "@/components/account/profile/styles";
import { StaggerItem } from "@/components/motion/stagger";
import { Link } from "@/i18n/navigation";
import type { SellOffer } from "@/types/sell-request";
import RequestPhoto from "@/components/sell-requests/photo";

export default function OfferCard({
  offer,
  goldValue,
  onAccept,
}: {
  offer: SellOffer;
  // Today's value of the gold, to compare the offer with
  goldValue: number | null;
  // Missing when the offer can't be chosen
  onAccept?: () => void;
}) {
  const t = useTranslations("Account.sellRequests.offers");
  const { store } = offer;
  const percent = goldValue ? Math.round((offer.amount.amount / goldValue) * 100) : null;

  return (
    <StaggerItem layout className={`${cardClass} flex flex-wrap items-start gap-4`}>
      <RequestPhoto src={store.logo_url ?? undefined} alt="" className="size-11 rounded-full" />

      <div className="min-w-0 flex-1">
        <Link href={`/store/${store.slug}`} className="font-bold text-foreground hover:underline ltr:font-playfair">
          {store.name}
        </Link>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {store.rating.average !== null && (
            <span className="inline-flex items-center gap-1">
              <Star className="size-3.5 fill-[#C9A24D] text-[#C9A24D]" aria-hidden />
              <span className="font-bold text-foreground">{store.rating.average}</span>({store.rating.count})
            </span>
          )}
          {store.offer_commitment_rate !== null && <span>{t("keeps", { rate: store.offer_commitment_rate })}</span>}
          {offer.distance_km !== null && <span>{t("away", { km: offer.distance_km })}</span>}
          <span>{offer.status_label}</span>
        </p>
        {offer.note && <p className="mt-2 text-sm italic text-muted-foreground">“{offer.note}”</p>}
      </div>

      <div className="text-end">
        <p className="text-xl font-bold text-[#0F4A31] ltr:font-playfair">{offer.amount.formatted}</p>
        {percent !== null && <p className="text-xs text-muted-foreground">{t("ofGoldValue", { percent })}</p>}
        {onAccept && (
          <button type="button" onClick={onAccept} className={`${submitClass} mt-2 cursor-pointer`}>
            {t("accept")}
          </button>
        )}
      </div>
    </StaggerItem>
  );
}
