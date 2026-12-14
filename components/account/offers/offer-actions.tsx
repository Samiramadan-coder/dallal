"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import ConfirmDialog from "@/components/account/confirm-dialog";
import { cancelClass, submitClass } from "@/components/account/profile/styles";
import { useAccountAction } from "@/components/account/use-account-action";
import { acceptOffer, counterOffer, rejectOffer, withdrawOffer } from "@/lib/offer-actions";
import { cn } from "@/lib/utils";
import type { ListingOffer } from "@/types/listing-offer";
import CounterDialog from "./counter-dialog";

// Counter offers each side can send on one offer
const MAX_COUNTERS = 3;

const CONFIRMS = { accept: acceptOffer, reject: rejectOffer, withdraw: withdrawOffer };
type Move = keyof typeof CONFIRMS;

const secondary = cn(cancelClass, "cursor-pointer border text-sm font-semibold");

// What the buyer can do now: answer the seller's counter, or take theirs back
export default function OfferActions({ offer }: { offer: ListingOffer }) {
  const t = useTranslations("Account.offers");
  const [move, setMove] = useState<Move | null>(null);
  const [countering, setCountering] = useState(false);
  const { pending, run } = useAccountAction();

  const answering = offer.status === "pending" && offer.your_turn;
  const open = offer.status === "pending" || offer.status === "held";
  const remaining = MAX_COUNTERS - offer.counters.buyer;
  if (!open) return null;

  return (
    <div className="flex w-full flex-wrap justify-end gap-2 border-t border-[#efe8db] pt-4">
      {answering ? (
        <>
          <button type="button" onClick={() => setMove("reject")} className={secondary}>
            {t("actions.reject")}
          </button>
          {remaining > 0 && (
            <button type="button" onClick={() => setCountering(true)} className={secondary}>
              {t("actions.counter")}
            </button>
          )}
          <button type="button" onClick={() => setMove("accept")} className={`${submitClass} cursor-pointer`}>
            {t("actions.accept")}
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setMove("withdraw")} className={secondary}>
          {t("actions.withdraw")}
        </button>
      )}

      <ConfirmDialog
        open={move !== null}
        onOpenChange={(next) => !next && setMove(null)}
        title={move ? t(`confirm.${move}.title`) : ""}
        body={move ? t(`confirm.${move}.body`, { amount: offer.amount.formatted }) : ""}
        cancel={t("confirm.cancel")}
        confirm={move ? t(`actions.${move}`) : ""}
        pending={pending}
        destructive={move !== "accept"}
        onConfirm={() => move && run(() => CONFIRMS[move](offer.id), () => setMove(null))}
      />

      {countering && (
        <CounterDialog
          current={offer.amount}
          remaining={remaining}
          pending={pending}
          onClose={() => setCountering(false)}
          onSubmit={(amount) => run(() => counterOffer(offer.id, amount), () => setCountering(false))}
        />
      )}
    </div>
  );
}
