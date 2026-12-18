"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { MAX_CANCEL_REASON } from "@/types/deal";

// The seller says why the reservation ends; the buyer reads it in the chat.
// Mounted while open
export default function CancelReservationDialog({
  pending,
  onSubmit,
  onClose,
}: {
  pending: boolean;
  onSubmit: (reason: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations("ListingDeal.seller.cancelDialog");
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);
  const missing = !reason.trim();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setTouched(true);
    if (!missing) onSubmit(reason.trim());
  }

  return (
    <Dialog open onOpenChange={(next) => !next && !pending && onClose()}>
      <DialogContent showCloseButton={false} className="rounded-2xl bg-white p-6 ring-0 sm:max-w-md">
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <div>
            <DialogTitle className="text-lg font-bold text-foreground ltr:font-playfair">{t("title")}</DialogTitle>
            <DialogDescription className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {t("body")}
            </DialogDescription>
          </div>

          <label className="flex flex-col gap-1.5 text-sm text-foreground">
            {t("reason")}
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={MAX_CANCEL_REASON}
              rows={3}
              disabled={pending}
              placeholder={t("placeholder")}
              aria-invalid={(touched && missing) || undefined}
              aria-describedby={touched && missing ? "cancel-reason-error" : undefined}
              className="w-full min-w-0 resize-none rounded-xl border border-[#dbe7e1] bg-white px-4 py-3 text-sm placeholder:text-[#a9a99f] focus-visible:border-[#1B6B4A] focus-visible:outline-none aria-invalid:border-destructive"
            />
          </label>
          {touched && missing && (
            <p id="cancel-reason-error" className="-mt-2 text-xs text-destructive">
              {t("required")}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={pending}
              className="h-11 cursor-pointer rounded-xl border border-[rgba(27,107,74,0.18)] text-sm font-bold text-foreground hover:bg-[#F5F0E8] disabled:opacity-50"
            >
              {t("keep")}
            </button>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-destructive text-sm font-bold text-white hover:opacity-90 disabled:opacity-60"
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
