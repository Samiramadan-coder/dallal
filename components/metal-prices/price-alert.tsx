"use client";

import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { BellRing } from "lucide-react";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { headingFont } from "@/constants/marketplace";
import { useMetalRates } from "@/hook/use-metal-rates";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const fieldClass =
  "h-11 rounded-lg border border-[rgba(27,107,74,0.2)] bg-white px-3 text-sm text-foreground focus:border-[#1B6B4A] focus:outline-none focus:ring-2 focus:ring-[rgba(27,107,74,0.12)] focus-visible:border-[#1B6B4A] focus-visible:ring-2 focus-visible:ring-[rgba(27,107,74,0.12)]";

export default function PriceAlert() {
  const locale = useLocale();
  const t = useTranslations("MetalPrices.alert");
  const rates = useMetalRates().gold.slice(0, 4);
  const [purity, setPurity] = useState(rates[0]?.label ?? "");
  const [direction, setDirection] = useState<"above" | "below">("above");
  const [amount, setAmount] = useState("");
  const current = rates.find((r) => r.label === purity) ?? rates[0];

  // No gold prices (API down): nothing to set an alert against
  if (!current) return null;

  return (
    <section className="pb-10">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          toast.success(t("saved"));
          setAmount("");
        }}
        className="rounded-2xl border border-primary/35 bg-[#FBF6E9] p-5 md:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/18 text-[#8B6914]">
            <BellRing className="size-5" />
          </span>
          <div>
            <h2
              className={cn(
                headingFont(locale),
                "text-xl font-bold text-foreground",
              )}
            >
              {t("title")}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#6B5E3C]">
              {t("description")}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center">
          <span className="text-sm font-semibold text-[#4A4840]">
            {t("notify")}
          </span>
          <Select value={purity} onValueChange={setPurity}>
            <SelectTrigger
              aria-label="Karat"
              className={cn(
                fieldClass,
                "w-full md:w-fit data-[size=default]:h-11",
              )}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              {rates.map((r) => (
                <SelectItem key={r.label} value={r.label}>
                  {r.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={direction}
            onValueChange={(v) => setDirection(v as "above" | "below")}
          >
            <SelectTrigger
              aria-label={t("above")}
              className={cn(
                fieldClass,
                "w-full md:w-fit data-[size=default]:h-11",
              )}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="above">{t("above")}</SelectItem>
              <SelectItem value="below">{t("below")}</SelectItem>
            </SelectContent>
          </Select>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={t("amount")}
            aria-label={t("amount")}
            className={cn(fieldClass, "md:w-40")}
          />
          <button
            type="submit"
            className="h-11 rounded-lg bg-[#1B6B4A] px-5 text-sm font-bold text-card-foreground transition-colors hover:bg-[#155A3D]"
          >
            {t("submit")}
          </button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {t("now", { value: current.price.toFixed(2) })}
        </p>
      </form>
    </section>
  );
}
