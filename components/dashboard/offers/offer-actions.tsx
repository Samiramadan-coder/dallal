"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import ConfirmDialog from "@/components/account/confirm-dialog";
import CounterDialog from "@/components/account/offers/counter-dialog";
import { cancelClass, submitClass } from "@/components/account/profile/styles";
import { useAccountAction } from "@/components/account/use-account-action";
import { acceptReceived, counterReceived, declineReceived } from "@/lib/store-offer-actions";
import { cn } from "@/lib/utils";
import type { ListingOffer } from "@/types/listing-offer";
import AcceptDialog from "./accept-dialog";

// Counter offers each side can send on one offer
const MAX_COUNTERS = 3;

const secondary = cn(cancelClass, "cursor-pointer border text-sm font-semibold");

// What the store can do while the buyer's offer is waiting for it
export default function StoreOfferActions({ offer }: { offer: ListingOffer }) {
  const t = useTranslations("Dashboard.offers");
  const [dialog, setDialog] = useState<"accept" | "counter" | "reject" | null>(null);
  const { pending, run } = useAccountAction();

  const remaining = MAX_COUNTERS - offer.counters.seller;
  const close = () => setDialog(null);
  if (offer.status !== "pending" || !offer.your_turn) return null;

  return (
    <div className="flex w-full flex-wrap justify-end gap-2 border-t border-[#efe8db] pt-4">
      <button type="button" onClick={() => setDialog("reject")} className={secondary}>
        {t("actions.reject")}
      </button>
      {remaining > 0 && (
        <button type="button" onClick={() => setDialog("counter")} className={secondary}>
          {t("actions.counter")}
        </button>
      )}
      <button type="button" onClick={() => setDialog("accept")} className={`${submitClass} cursor-pointer`}>
        {t("actions.accept")}
      </button>

      <ConfirmDialog
        open={dialog === "reject"}
        onOpenChange={(next) => !next && close()}
        title={t("confirm.reject.title")}
        body={t("confirm.reject.body", { amount: offer.amount.formatted })}
        cancel={t("confirm.cancel")}
        confirm={t("actions.reject")}
        pending={pending}
        destructive
        onConfirm={() => run(() => declineReceived(offer.id), close)}
      />

      {dialog === "accept" && (
        <AcceptDialog
          amount={offer.amount}
          pending={pending}
          onClose={close}
          onSubmit={(hours) => run(() => acceptReceived(offer.id, hours), close)}
        />
      )}

      {dialog === "counter" && (
        <CounterDialog
          namespace="Dashboard.offers.counter"
          current={offer.amount}
          remaining={remaining}
          pending={pending}
          onClose={close}
          onSubmit={(amount) => run(() => counterReceived(offer.id, amount), close)}
        />
      )}
    </div>
  );
}
