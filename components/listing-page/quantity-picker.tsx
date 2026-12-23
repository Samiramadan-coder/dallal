"use client";

import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

const step =
  "flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#ddd2ba] bg-white hover:border-[#1B6B4A] disabled:cursor-not-allowed disabled:opacity-40";

// How many pieces the offer is for: 1 to what's left
export default function QuantityPicker({
  value,
  max,
  onChange,
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const t = useTranslations("ListingPage.offer");

  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex flex-col">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t("quantity")}</span>
        <span className="text-xs text-[#4A4840]">{t("quantityLeft", { count: max })}</span>
      </span>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={t("less")} className={step}>
          <Minus className="size-4" aria-hidden />
        </button>
        <output aria-live="polite" className="min-w-6 text-center text-lg font-bold">
          {value}
        </output>
        <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={t("more")} className={step}>
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
