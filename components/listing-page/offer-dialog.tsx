"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { XIcon } from "lucide-react";
import { toast } from "@/lib/toast";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import { sendOffer } from "@/lib/listing-contact-actions";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import type { Money } from "@/types/plans";
import QuantityPicker from "./quantity-picker";

// Percent below the asking price, one tap each
const DISCOUNTS = [3, 5, 8];
const label = "text-xs font-bold uppercase tracking-wider text-muted-foreground";

const below = (amount: number, percent: number) => String(Math.round(amount * (1 - percent / 100)));

// An amount below the asking price, sent to the seller
export default function OfferDialog({
  listingId,
  open,
  onClose,
  price,
  isStore,
  available = 1,
}: {
  listingId: number;
  open: boolean;
  onClose: () => void;
  price: Money;
  isStore: boolean;
  // Pieces left. A store's listing with several lets the buyer pick how many
  available?: number;
}) {
  const t = useTranslations("ListingPage.offer");
  const locale = useLocale();
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, startSending] = useTransition();
  const [quantity, setQuantity] = useState(1);
  // Lowered when the API says fewer pieces are left
  const [max, setMax] = useState(available);
  const limit = Math.min(max, available);
  const pieces = isStore && limit > 1;
  const count = pieces ? Math.min(quantity, limit) : 1;
  // The amount is the total for every piece
  const total = price.amount * count;
  const money = (value: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: price.currency, maximumFractionDigits: 2 }).format(value);
  const asking = count > 1 ? money(total) : price.formatted;
  const perPiece = count > 1 && Number(amount) > 0 ? money(Number(amount) / count) : null;

  function change(value: string) {
    setAmount(value);
    setError(null);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const value = Number(amount);
    if (!(value > 0)) return setError(t("errorRequired"));
    if (!Number.isInteger(value)) return setError(t("errorWhole"));
    if (value >= total) return setError(t("errorTooHigh", { price: asking }));

    startSending(async () => {
      const result = await sendOffer(listingId, value, message, count);
      if (!result.ok) {
        const left = result.details?.available;
        if (result.code === "quantity_unavailable" && typeof left === "number") {
          setMax(Math.max(left, 1));
          setQuantity((q) => Math.min(q, Math.max(left, 1)));
        }
        setError(Object.values(result.fieldErrors ?? {})[0] ?? result.message);
        return;
      }
      toast.success(result.data.message ?? t("sent"));
      change("");
      setMessage("");
      onClose();
    });
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        aria-describedby={undefined}
        showCloseButton={false}
        overlayClassName="bg-[#0A2A1C]/70"
        className="max-h-[calc(100dvh-2rem)] gap-4 overflow-y-auto rounded-2xl bg-[#FDFBF6] p-6 text-foreground sm:max-w-md"
      >
        <DialogClose
          aria-label={t("close")}
          className="absolute top-4 inset-e-4 flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#e5dcc8] bg-white text-muted-foreground hover:text-foreground"
        >
          <XIcon className="size-4" aria-hidden />
        </DialogClose>

        <DialogTitle className={cn(headingFont(locale), "pe-10 text-2xl font-bold leading-tight")}>
          {t("title")}
        </DialogTitle>

        <p className="flex items-center justify-between gap-3 rounded-xl bg-[#F1EADA] px-4 py-3">
          <span className="text-sm text-[#4A4840]">
            {t("asking")}
            {count > 1 && <span className="block text-xs">{t("askingUnits", { count, price: price.formatted })}</span>}
          </span>
          <span className={cn(headingFont(locale), "text-base font-bold")} dir="ltr">
            {asking}
          </span>
        </p>

        <form onSubmit={submit} noValidate className="flex flex-col gap-3">
          {pieces && (
            <QuantityPicker
              value={count}
              max={limit}
              onChange={(next) => {
                setQuantity(next);
                change("");
              }}
            />
          )}
          <label className="flex flex-col gap-1.5">
            <span className={label}>{t("amount", { currency: price.currency })}</span>
            <input
              type="number"
              inputMode="decimal"
              min="1"
              dir="ltr"
              value={amount}
              placeholder={below(total, 6)}
              onChange={(e) => change(e.target.value)}
              aria-invalid={Boolean(error)}
              className="h-12 rounded-xl border border-[#ddd2ba] bg-white px-4 text-lg font-bold outline-none [appearance:textfield] focus:border-[#1B6B4A] aria-invalid:border-destructive rtl:text-right [&::-webkit-inner-spin-button]:appearance-none"
            />
            {perPiece && <span className="text-xs text-[#4A4840]">{t("perPiece", { price: perPiece })}</span>}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {DISCOUNTS.map((percent) => (
              <button
                key={percent}
                type="button"
                aria-pressed={amount === below(total, percent)}
                onClick={() => change(below(total, percent))}
                dir="ltr"
                className="h-9 cursor-pointer rounded-full border border-[#ddd2ba] bg-white text-sm font-bold hover:border-[#1B6B4A] aria-pressed:border-[#1B6B4A] aria-pressed:bg-[#E9F3EC]"
              >
                −{percent}%
              </button>
            ))}
          </div>

          <p className="text-xs leading-relaxed text-[#4A4840]">{t(isStore ? "termsStore" : "termsSeller")}</p>

          <label className="flex flex-col gap-1.5">
            <span className={label}>{t("message")}</span>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={500}
              placeholder={t("messagePlaceholder")}
              className="min-h-16 resize-none rounded-xl border-[#ddd2ba] bg-white px-4 py-3"
            />
          </label>

          {/* By the button: the API's refusals aren't only about the amount */}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={sending}
            className="mt-2 h-12 cursor-pointer rounded-xl bg-[#1B6B4A] text-sm font-bold text-white hover:bg-[#165a3e] disabled:cursor-wait disabled:opacity-60"
          >
            {t("submit")}
          </button>
        </form>

        <p className="text-center text-xs leading-relaxed text-muted-foreground">{t("disclaimer")}</p>
      </DialogContent>
    </Dialog>
  );
}
