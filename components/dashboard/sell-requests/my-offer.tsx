"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";

import ConfirmDialog from "@/components/account/confirm-dialog";
import { cancelClass } from "@/components/account/profile/styles";
import { Button } from "@/components/ui/button";
import { withdrawOffer } from "@/lib/store-sell-actions";
import type { Money } from "@/types/catalog";
import type { SellMyOffer } from "@/types/sell-request";
import OfferForm from "./offer-form";
import { useOfferAction } from "./use-offer-action";

// The offer the store sent; it can be changed or withdrawn while it waits
export default function MyOffer({
  requestId,
  offer,
  goldValue,
  editable,
}: {
  requestId: number;
  offer: SellMyOffer;
  goldValue: Money | null;
  editable: boolean;
}) {
  const t = useTranslations("Dashboard.sellRequests.offer");
  const format = useFormatter();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const { pending, run } = useOfferAction();
  const date = (iso: string) => format.dateTime(new Date(iso), { dateStyle: "medium" });

  if (editing && editable) {
    return (
      <OfferForm
        requestId={requestId}
        offer={offer}
        currency={offer.amount.currency}
        goldValue={goldValue}
        onClose={() => setEditing(false)}
      />
    );
  }

  return (
    <div>
      <p className="text-2xl font-bold text-[#0F4A31] ltr:font-playfair">{offer.amount.formatted}</p>
      <p className="mt-1 text-xs text-muted-foreground">
        {offer.status_label} · {t("sent", { date: date(offer.sent_at) })}
        {offer.updated_at !== offer.sent_at && ` · ${t("updated", { date: date(offer.updated_at) })}`}
      </p>
      {offer.note && <p className="mt-2 text-sm italic text-muted-foreground">“{offer.note}”</p>}

      {editable && (
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <Button type="button" variant="outline" onClick={() => setEditing(true)} className={`${cancelClass} cursor-pointer`}>
            {t("change")}
          </Button>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="cursor-pointer text-sm font-bold text-destructive hover:underline"
          >
            {t("withdraw.button")}
          </button>
        </div>
      )}

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t("withdraw.title")}
        body={t("withdraw.body")}
        cancel={t("withdraw.keep")}
        confirm={t("withdraw.confirm")}
        pending={pending}
        destructive
        onConfirm={() => run(() => withdrawOffer(requestId, offer.id), { done: () => setConfirming(false) })}
      />
    </div>
  );
}
