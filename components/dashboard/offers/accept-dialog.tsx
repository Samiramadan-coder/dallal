"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import type { Money } from "@/types/catalog";

// The API takes 2 to 48 hours
const HOURS = [2, 6, 12, 24, 48];

// The seller says how long the piece stays reserved. Mounted while open
export default function AcceptDialog({
  amount,
  pending,
  onSubmit,
  onClose,
}: {
  amount: Money;
  pending: boolean;
  onSubmit: (hours: number) => void;
  onClose: () => void;
}) {
  const t = useTranslations("Dashboard.offers.accept");
  const [hours, setHours] = useState(24);

  return (
    <Dialog open onOpenChange={(next) => !next && !pending && onClose()}>
      <DialogContent showCloseButton={false} className="rounded-2xl bg-white p-6 ring-0 sm:max-w-sm">
        <div>
          <DialogTitle className="text-lg font-bold text-foreground ltr:font-playfair">{t("title")}</DialogTitle>
          <DialogDescription className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {t("body", { amount: amount.formatted })}
          </DialogDescription>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">{t("hours")}</legend>
          <div className="flex flex-wrap gap-2">
            {HOURS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={hours === option}
                onClick={() => setHours(option)}
                className={cn(
                  "cursor-pointer rounded-xl border px-3 py-2 text-xs font-bold",
                  hours === option ? "border-[#0F4A31] bg-[#0F4A31] text-white" : "border-[#ddd2ba] text-foreground",
                )}
              >
                {t("option", { hours: option })}
              </button>
            ))}
          </div>
        </fieldset>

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
            type="button"
            onClick={() => onSubmit(hours)}
            disabled={pending}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1B6B4A] text-sm font-bold text-white hover:opacity-90 disabled:opacity-60"
          >
            {pending && <Spinner className="size-3.5" />}
            {t("submit")}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
