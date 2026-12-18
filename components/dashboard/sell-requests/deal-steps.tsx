"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { controlClass, submitClass } from "@/components/account/profile/styles";
import ConfirmDialog from "@/components/account/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { toNumber } from "@/lib/listing-form/values";
import { markPurchased, setFinalPrice } from "@/lib/store-deal-actions";
import { PRICE_REASONS, type PriceReason } from "@/types/sell-request";
import { useOfferAction } from "./use-offer-action";

// The store's steps after the visit: the final price, then paying the seller
export default function DealSteps({
  dealId,
  offerAmount,
  finalAmount,
  savedReason,
  amountLabel,
}: {
  dealId: number;
  offerAmount: number;
  // Set once the price is confirmed
  finalAmount: number | null;
  savedReason: PriceReason | null;
  amountLabel: string;
}) {
  const t = useTranslations("Account.sellRequests.deal.storeActions");
  const { pending, run } = useOfferAction();
  const [amount, setAmount] = useState(String(finalAmount ?? offerAmount));
  const [reason, setReason] = useState<PriceReason | "">(savedReason ?? "");
  const [paying, setPaying] = useState(false);
  const value = toNumber(amount);
  const valid = Number.isInteger(value) && value > 0;
  // Paying less than offered needs a reason
  const lower = valid && value < offerAmount;

  function savePrice(event: React.FormEvent) {
    event.preventDefault();
    if (!valid || (lower && !reason)) return;
    run(() => setFinalPrice(dealId, value, lower ? (reason as PriceReason) : null));
  }

  return (
    <div className="mt-4 flex flex-col gap-4 rounded-xl border border-[#d5e2dc] px-4 py-4">
      <form onSubmit={savePrice} noValidate className="flex flex-col gap-3">
        <label htmlFor={`final-${dealId}`} className="text-sm font-bold text-foreground">
          {t("finalPrice", { currency: amountLabel })}
        </label>
        <Input
          id={`final-${dealId}`}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          inputMode="numeric"
          className={controlClass}
        />
        {lower && (
          // "" shows the placeholder until a reason is picked
          <Select value={reason} onValueChange={(value) => setReason(value as PriceReason)}>
            <SelectTrigger
              aria-label={t("reason")}
              className="h-12 w-full rounded-xl border-[#dbe7e1] bg-white px-3 text-[15px] data-[size=default]:h-12"
            >
              <SelectValue placeholder={t("reason")} />
            </SelectTrigger>
            <SelectContent position="popper">
              {PRICE_REASONS.map((key) => (
                <SelectItem key={key} value={key}>
                  {t(`reasons.${key}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Button
          type="submit"
          disabled={pending || !valid || (lower && !reason)}
          className={`${submitClass} cursor-pointer self-end`}
        >
          {pending && <Spinner />}
          {t(finalAmount === null ? "setPrice" : "changePrice")}
        </Button>
      </form>

      {finalAmount !== null && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#efe8db] pt-4">
          <p className="text-sm text-foreground">{t("payHint")}</p>
          <Button type="button" onClick={() => setPaying(true)} className={`${submitClass} cursor-pointer`}>
            {t("purchased")}
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={paying}
        onOpenChange={setPaying}
        title={t("purchasedTitle")}
        body={t("purchasedBody")}
        cancel={t("cancel")}
        confirm={t("purchased")}
        pending={pending}
        onConfirm={() => run(() => markPurchased(dealId), { done: () => setPaying(false) })}
      />
    </div>
  );
}
