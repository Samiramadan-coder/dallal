"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import ConfirmDialog from "@/components/account/confirm-dialog";
import { cancelClass, submitClass } from "@/components/account/profile/styles";
import { useAccountAction } from "@/components/account/use-account-action";
import { cancelReservation, markDealSold } from "@/lib/listing-deal-actions";
import { cn } from "@/lib/utils";
import type { ListingMode } from "@/types/listing";
import CancelReservationDialog from "./cancel-reservation-dialog";

// The store's moves while the piece is reserved: hand it over and mark it
// sold, or end the reservation
export default function DealSellerActions({
  dealId,
  amount,
  mode = "store",
}: {
  dealId: number;
  amount: string;
  mode?: ListingMode;
}) {
  const t = useTranslations("ListingDeal.seller");
  const [dialog, setDialog] = useState<"sold" | "cancel" | null>(null);
  const { pending, run } = useAccountAction();
  const close = () => setDialog(null);

  return (
    <div className="mt-3 flex flex-wrap justify-end gap-2">
      <button
        type="button"
        onClick={() => setDialog("cancel")}
        className={cn(cancelClass, "cursor-pointer border text-sm font-semibold")}
      >
        {t("cancel")}
      </button>
      <button type="button" onClick={() => setDialog("sold")} className={`${submitClass} cursor-pointer`}>
        {t("markSold")}
      </button>

      <ConfirmDialog
        open={dialog === "sold"}
        onOpenChange={(next) => !next && close()}
        title={t("soldDialog.title")}
        body={t("soldDialog.body", { amount })}
        cancel={t("soldDialog.keep")}
        confirm={t("markSold")}
        pending={pending}
        onConfirm={() => run(() => markDealSold(dealId, mode), close)}
      />

      {dialog === "cancel" && (
        <CancelReservationDialog
          pending={pending}
          onClose={close}
          onSubmit={(reason) => run(() => cancelReservation(dealId, reason, mode), close)}
        />
      )}
    </div>
  );
}
