import { getLocale, getTranslations } from "next-intl/server";
import { unitsText } from "@/lib/offer-amount";

import ConfirmReceived from "@/components/account/offers/confirm-received";
import DealSellerActions from "@/components/dashboard/offers/deal-seller-actions";
import AppointmentTime from "@/components/sell-requests/appointment-time";
import type { ChatMode } from "@/types/chat";
import type { ListingDeal } from "@/types/deal";

import Countdown from "./countdown";

// Pinned under the header while the piece is reserved, or sold and waiting
// for the buyer. The moves are the offers pages': the store marks it sold or
// ends the reservation, the buyer confirms they got it. Gone once the deal
// is completed or cancelled (the thread's system lines say so)
export default async function DealBanner({
  deal,
  mode,
  canSend,
}: {
  deal: ListingDeal;
  mode: ChatMode;
  // false for a viewer of the store
  canSend: boolean;
}) {
  const [t, tc] = await Promise.all([getTranslations("ListingDeal"), getTranslations("Chat.deal")]);
  const cancelled = deal.status === "cancelled" || !!deal.cancelled_at;
  const completed = !!deal.completed_at || deal.status === "completed";
  const sold = !!deal.sold_at || deal.status === "sold";
  if (cancelled || completed) return null;

  // A person can also be the seller, on their own listing
  const buyer = deal.you_are === "buyer";
  const total = deal.final_amount ?? deal.offer_amount;
  // Several pieces: "2 × 350 = 700", so the total isn't read as one piece's
  const units = unitsText(await getTranslations("OfferAmount"), await getLocale(), {
    amount: total,
    quantity: deal.quantity,
    unit: deal.final_amount ? null : deal.unit_amount,
  });
  const amount = units ?? total.formatted;

  return (
    <div className="border-b border-[#d5e2dc] bg-[#f4f8f6] px-4 py-3 text-sm">
      {!sold && deal.reserved_until && (
        <p className="font-bold text-[#0F4A31]">
          {buyer ? tc("reservedForYou") : tc("reservedFor", { name: deal.buyer?.name ?? tc("buyer") })}{" "}
          <AppointmentTime at={deal.reserved_until} /> <Countdown until={deal.reserved_until} />
        </p>
      )}
      {sold && deal.confirm_by && (
        <p className="font-bold text-[#0F4A31]">
          {t("confirmBy")} <AppointmentTime at={deal.confirm_by} /> <Countdown until={deal.confirm_by} />
        </p>
      )}

      {!sold && !buyer && (
        <>
          <p className="mt-1 text-muted-foreground">{t("seller.hint")}</p>
          {canSend && <DealSellerActions dealId={deal.id} amount={amount} mode={mode} />}
        </>
      )}
      {!sold && buyer && <p className="mt-1 text-muted-foreground">{t("buyer.hint")}</p>}
      {sold && !buyer && <p className="mt-1 text-muted-foreground">{t("seller.waiting")}</p>}
      {sold && buyer && <ConfirmReceived dealId={deal.id} title={deal.listing.title} />}
    </div>
  );
}
