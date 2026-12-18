"use client";

import { useForm, useWatch } from "react-hook-form";
import { useTranslations } from "next-intl";

import { controlClass, submitClass, cancelClass } from "@/components/account/profile/styles";
import { fieldA11yProps, LabeledField } from "@/components/form/input";
import Appear from "@/components/motion/appear";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toNumber } from "@/lib/listing-form/values";
import { changeOffer, makeOffer } from "@/lib/store-sell-actions";
import type { Money } from "@/types/catalog";
import type { SellMyOffer } from "@/types/sell-request";
import { useOfferAction } from "./use-offer-action";

type Values = { amount: string; note: string };

// Sends a new offer, or changes `offer` when given
export default function OfferForm({
  requestId,
  offer,
  currency,
  goldValue,
  onClose,
}: {
  requestId: number;
  offer?: SellMyOffer;
  currency: string | null;
  // Today's value of the gold, to compare the offer with
  goldValue: Money | null;
  // Leaves the change form
  onClose?: () => void;
}) {
  const t = useTranslations("Dashboard.sellRequests.offer");
  const { pending, run } = useOfferAction();
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm<Values>({
    defaultValues: { amount: offer ? String(offer.amount.amount) : "", note: offer?.note ?? "" },
  });
  const amount = toNumber(useWatch({ control, name: "amount" }));
  const percent = goldValue?.amount && amount > 0 ? Math.round((amount / goldValue.amount) * 100) : null;

  const submit = handleSubmit((values) => {
    const input = { amount: toNumber(values.amount), note: values.note };
    run(() => (offer ? changeOffer(requestId, offer.id, input) : makeOffer(requestId, input)), {
      done: onClose,
      onFieldErrors: (fields) => {
        for (const [name, message] of Object.entries(fields)) {
          if (name === "amount" || name === "note") setError(name, { type: "server", message });
        }
      },
    });
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <LabeledField
        id="offer-amount"
        label={currency ? t("amountIn", { currency }) : t("amount")}
        error={errors.amount}
        required
      >
        <Input
          {...fieldA11yProps("offer-amount", errors.amount)}
          {...register("amount", {
            validate: (value) => {
              const number = toNumber(value);
              return (Number.isInteger(number) && number > 0) || t("amountInvalid");
            },
          })}
          inputMode="numeric"
          className={controlClass}
        />
        <Appear show={percent !== null}>
          {percent !== null && <p className="text-xs text-muted-foreground">{t("ofGoldValue", { percent })}</p>}
        </Appear>
      </LabeledField>

      <LabeledField id="offer-note" label={t("note")} error={errors.note}>
        <Textarea
          {...fieldA11yProps("offer-note", errors.note)}
          {...register("note")}
          maxLength={500}
          placeholder={t("notePlaceholder")}
          className="min-h-20 rounded-xl border-[#dbe7e1] bg-white px-4 py-3 text-[15px] shadow-none"
        />
      </LabeledField>

      <div className="flex flex-wrap justify-end gap-3 pt-1">
        {onClose && (
          <Button type="button" variant="outline" onClick={onClose} disabled={pending} className={cancelClass}>
            {t("cancel")}
          </Button>
        )}
        <Button type="submit" disabled={pending} className={`${submitClass} cursor-pointer`}>
          {pending && <Spinner />}
          {offer ? t("save") : t("send")}
        </Button>
      </div>
    </form>
  );
}
