"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { headingFont } from "@/constants/marketplace";
import { useCalculation } from "@/hook/use-calculation";
import { useCurrency } from "@/hook/use-currency";
import { useMetalRates } from "@/hook/use-metal-rates";
import { Link, useCountryParam } from "@/i18n/navigation";
import AnimatedAmount from "./animated-amount";

const field =
  "h-12 w-full rounded-xl border border-primary/25 bg-background px-4 text-sm text-card-foreground";

// "What is my gold worth?": the gold value only, the full calculator is a tap away
export default function CalculatorTeaser() {
  const locale = useLocale();
  const t = useTranslations("Home.calculatorTeaser");
  const country = useCountryParam();
  const { format } = useCurrency();
  const rates = useMetalRates().gold;
  const [picked, setPicked] = useState<string>();
  const [weight, setWeight] = useState("10");

  const rate =
    rates.find((r) => r.label === picked) ??
    rates.find((r) => r.label.startsWith("22")) ??
    rates[0];
  const parsed = Number(weight);
  const grams = Number.isFinite(parsed) && parsed > 0 ? parsed : null;

  const quote = useCalculation(
    "sell",
    rate && country && grams
      ? {
          country: country.toUpperCase(),
          karat: rate.karat,
          weight: grams,
          unit: "gram",
        }
      : null,
  );

  // No gold prices (API down, or not priced here): nothing to tease
  if (!rate) return null;
  // The API's value, and the same formula locally until it arrives
  const value = grams
    ? (quote.data?.gold_value.amount ?? grams * rate.price)
    : null;

  return (
    <section
      aria-labelledby="calc-teaser-title"
      className="bg-background py-16 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-8 rounded-3xl border border-primary/25 bg-card p-6 md:grid-cols-2 md:items-center md:p-10">
          <div>
            <h2
              id="calc-teaser-title"
              className={`${headingFont(locale)} text-3xl font-bold text-card-foreground md:text-4xl`}
            >
              {t("title")}
            </h2>
            <p className="mt-2 text-[#B9B5A6]">{t("description")}</p>
          </div>

          <div>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs font-semibold text-muted-foreground">
                {t("karat")}
                <Select value={rate.label} onValueChange={setPicked}>
                  <SelectTrigger className={`mt-1.5 h-12! ${field}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent position="popper" className="bg-background">
                    {rates.map((r) => (
                      <SelectItem key={r.label} value={r.label}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <label className="text-xs font-semibold text-muted-foreground">
                {t("weight")}
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className={`mt-1.5 outline-none focus:border-primary ${field}`}
                />
              </label>
            </div>

            <p className="mt-5 text-xs text-muted-foreground">{t("value")}</p>
            <p
              className={`${headingFont(locale)} text-4xl font-bold text-primary`}
            >
              {value === null ? (
                "—"
              ) : (
                <AnimatedAmount value={value} format={format} />
              )}
            </p>

            <Link
              href="/calculator"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-bold text-background hover:bg-[#D9B55A]"
            >
              {t("cta")}
              <ArrowRight className="size-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
