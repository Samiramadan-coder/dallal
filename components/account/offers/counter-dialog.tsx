"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import type { Money } from "@/types/catalog";

// A new amount in answer to the other side's. Mounted while open
export default function CounterDialog({
  current,
  remaining,
  pending,
  onSubmit,
  onClose,
  namespace = "Account.offers.counter",
}: {
  // The other side's amount being answered
  current: Money;
  remaining: number;
  pending: boolean;
  onSubmit: (amount: number) => void;
  onClose: () => void;
  namespace?: "Account.offers.counter" | "Dashboard.offers.counter";
}) {
  const t = useTranslations(namespace);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const value = Number(amount);
    if (!(value > 0)) return setError(t("errorRequired"));
    if (!Number.isInteger(value)) return setError(t("errorWhole"));
    onSubmit(value);
  }

  return (
    <Dialog open onOpenChange={(next) => !next && !pending && onClose()}>
      <DialogContent showCloseButton={false} className="rounded-2xl bg-white p-6 ring-0 sm:max-w-sm">
        <div>
          <DialogTitle className="text-lg font-bold text-foreground ltr:font-playfair">{t("title")}</DialogTitle>
          <DialogDescription className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {t("body", { amount: current.formatted, remaining })}
          </DialogDescription>
        </div>

        <form onSubmit={submit} noValidate className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {t("amount", { currency: current.currency })}
            </span>
            <input
              type="number"
              inputMode="numeric"
              min="1"
              dir="ltr"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError(null);
              }}
              aria-invalid={Boolean(error)}
              // min-w-0: an input's own width would push the dialog wider
              className="h-12 w-full min-w-0 rounded-xl border border-[#ddd2ba] bg-white px-4 text-lg font-bold outline-none [appearance:textfield] focus:border-[#1B6B4A] aria-invalid:border-destructive rtl:text-right [&::-webkit-inner-spin-button]:appearance-none"
            />
          </label>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={pending}
              className="h-11 cursor-pointer rounded-xl border border-[rgba(27,107,74,0.18)] text-sm font-bold text-foreground hover:bg-[#F5F0E8] disabled:opacity-50"
            >
              {t("cancel")}
            </button>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1B6B4A] text-sm font-bold text-white hover:opacity-90 disabled:opacity-60"
            >
              {pending && <Spinner className="size-3.5" />}
              {t("submit")}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
