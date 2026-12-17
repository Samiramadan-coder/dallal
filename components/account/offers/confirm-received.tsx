"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import ConfirmDialog from "@/components/account/confirm-dialog";
import { useAccountAction } from "@/components/account/use-account-action";
import { confirmDeal } from "@/lib/deal-actions";
import { promptReview } from "@/lib/review-prompt";

// The buyer confirms they got the piece, after the seller marked it sold
export default function ConfirmReceived({ dealId, title }: { dealId: number; title: string }) {
  const t = useTranslations("ListingDeal.buyer.confirm");
  const [open, setOpen] = useState(false);
  const { pending, run } = useAccountAction();

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d5e2dc] px-4 py-3">
      <p className="text-sm text-foreground">{t("hint")}</p>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="h-10 cursor-pointer rounded-xl bg-[#1B6B4A] px-5 text-sm font-bold text-white hover:opacity-90"
      >
        {t("button")}
      </button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={t("title")}
        body={t("body", { title })}
        cancel={t("keep")}
        confirm={t("submit")}
        pending={pending}
        onConfirm={() =>
          run(async () => {
            const result = await confirmDeal(dealId);
            // The review dialog opens once the page reloads with the deal completed
            if (result.ok) promptReview(dealId);
            return result;
          }, () => setOpen(false))
        }
      />
    </div>
  );
}
