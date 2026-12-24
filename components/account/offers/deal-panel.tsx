import { getLocale, getTranslations } from "next-intl/server";
import { unitsText } from "@/lib/offer-amount";

import DealSellerActions from "@/components/dashboard/offers/deal-seller-actions";
import ReviewDealButton from "@/components/reviews/review-deal-button";
import AppointmentTime from "@/components/sell-requests/appointment-time";
import { getCurrentUser } from "@/lib/session";
import StepList from "@/components/sell-requests/step-list";
import type { ListingDeal } from "@/types/deal";
import type { ListingMode } from "@/types/listing";
import ConfirmReceived from "./confirm-received";

// What happened after an offer was accepted: reserved → sold → confirmed.
// The seller hands the piece over and marks it sold (or ends the
// reservation); the buyer confirms they got it, then rates the seller
export default async function DealPanel({
  deal,
  side,
  canAct = true,
  mode = "store",
}: {
  deal: ListingDeal;
  side: "buyer" | "seller";
  // Who the seller acts as
  mode?: ListingMode;
  // Store viewers only read
  canAct?: boolean;
}) {
  const [t, user] = await Promise.all([getTranslations("ListingDeal"), getCurrentUser()]);
  // A piece bought from a store the user is in can't be rated (403 self_review)
  const ownStore = !!deal.store && !!user?.stores.some((store) => store.id === deal.store?.id);
  const total = deal.final_amount ?? deal.offer_amount;
  // Several pieces: "2 × 350 = 700", so the total isn't read as one piece's
  const units = unitsText(await getTranslations("OfferAmount"), await getLocale(), {
    amount: total,
    quantity: deal.quantity,
    unit: deal.final_amount ? null : deal.unit_amount,
  });
  const amount = units ?? total.formatted;
  const cancelled = deal.status === "cancelled" || !!deal.cancelled_at;
  const sold = !!deal.sold_at || deal.status === "sold";
  const completed = !!deal.completed_at || deal.status === "completed";
  const reserved = !cancelled && !sold && !completed;

  return (
    <div className="w-full border-t border-[#efe8db] pt-4">
      {cancelled ? (
        <div className="rounded-xl bg-[#fbf3f2] px-4 py-3 text-sm">
          <p className="font-bold text-foreground">{t("cancelled")}</p>
          {deal.cancel_reason && <p className="mt-1 italic text-muted-foreground">“{deal.cancel_reason}”</p>}
        </div>
      ) : (
        <>
          <StepList
            steps={[
              { key: "reserved", label: t("steps.reserved"), done: true },
              { key: "sold", label: t("steps.sold"), done: sold || completed },
              { key: "completed", label: t("steps.completed"), done: completed },
            ]}
          />

          {units && <p className="mt-2 text-xs font-semibold text-[#4A4840]">{units}</p>}
          {reserved && deal.reserved_until && (
            <p className="mt-2 text-xs text-muted-foreground">
              {t("reservedUntil")} <AppointmentTime at={deal.reserved_until} />
            </p>
          )}
          {sold && !completed && deal.confirm_by && (
            <p className="mt-2 text-xs text-muted-foreground">
              {t("confirmBy")} <AppointmentTime at={deal.confirm_by} />
            </p>
          )}

          {side === "seller" && reserved && (
            <>
              <p className="mt-3 text-sm text-foreground">{t("seller.hint")}</p>
              {canAct && <DealSellerActions dealId={deal.id} amount={amount} mode={mode} />}
            </>
          )}
          {side === "seller" && sold && !completed && (
            <p className="mt-3 text-sm text-foreground">{t("seller.waiting")}</p>
          )}

          {side === "buyer" && reserved && <p className="mt-3 text-sm text-foreground">{t("buyer.hint")}</p>}
          {side === "buyer" && sold && !completed && <ConfirmReceived dealId={deal.id} title={deal.listing.title} />}
          {side === "buyer" && completed && ownStore && (
            <p className="mt-3 rounded-xl bg-[#f4f8f6] px-4 py-3 text-sm text-muted-foreground">
              {t("buyer.ownStore")}
            </p>
          )}
          {side === "buyer" && completed && !ownStore && (
            <ReviewDealButton dealId={deal.id} title={t(deal.store ? "buyer.reviewStore" : "buyer.reviewSeller")} />
          )}
        </>
      )}
    </div>
  );
}
