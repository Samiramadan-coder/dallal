"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { changeTrend, cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import { headingFont, type Metal } from "@/constants/marketplace";
import { useCurrency } from "@/hook/use-currency";
import { useMetalRates } from "@/hook/use-metal-rates";
import { useMetalPrices } from "@/providers/metal-prices";

const metals: Metal[] = ["gold", "silver", "platinum"];

export default function MetalPrices() {
  const locale = useLocale();
  const t = useTranslations("Home.metals");
  const metalRates = useMetalRates();
  const prices = useMetalPrices();
  const { format, label: currency } = useCurrency();
  const [metal, setMetal] = useState<Metal>("gold");
  const font = headingFont(locale);

  return (
    <section
      aria-labelledby="metal-strip-title"
      className="border-y border-primary/18 bg-[#0A2A1C]"
    >
      <div className="mx-auto max-w-7xl px-6 py-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <h2
              id="metal-strip-title"
              className={`${font} text-lg font-bold text-card-foreground`}
            >
              {t("title")}
            </h2>
            <div
              className="flex rounded-full border border-primary/25 p-0.5"
              role="tablist"
            >
              {metals.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={metal === m}
                  onClick={() => setMetal(m)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-semibold",
                    metal === m
                      ? "bg-primary text-background"
                      : "text-[#B9B5A6] hover:text-card-foreground",
                  )}
                >
                  {t(m)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>{t("unit", { currency })}</span>
            {/* "Market closed — last update …", worded by the API */}
            {prices && !prices.market_open && prices.notice && (
              <span className="text-[#B9B5A6]">{prices.notice}</span>
            )}
            <Link
              href="/metal-prices"
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              {t("allPrices")}
              <ArrowRight className="size-3.5 rtl:rotate-180" />
            </Link>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.ul
            key={metal}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-5 grid grid-cols-2 gap-3 max-md:[&>*:last-child:nth-child(odd)]:col-span-2 md:grid-cols-4 lg:grid-cols-5">
            {metalRates[metal].map((rate) => {
              const trend =
                rate.change === null ? "flat" : changeTrend(rate.change);
              return (
                <li
                  key={rate.label}
                  className="rounded-xl border border-primary/18 bg-card px-4 py-3"
                >
                  <div className="flex items-center justify-between text-xs text-[#B9B5A6]">
                    <span className="font-semibold text-card-foreground">
                      {rate.label}
                    </span>
                    {/* No previous close yet (e.g. launch day): no percentage */}
                    {rate.change === null ? (
                      <span>—</span>
                    ) : (
                      <span
                        dir="ltr"
                        className={cn(
                          "inline-flex items-center gap-1",
                          trend === "up"
                            ? "text-[#4ADE80]"
                            : trend === "down"
                              ? "text-[#F87171]"
                              : "text-[#B9B5A6]",
                        )}
                      >
                        {trend === "up" ? (
                          <TrendingUp className="size-3" />
                        ) : trend === "down" ? (
                          <TrendingDown className="size-3" />
                        ) : null}
                        {trend === "up" ? "+" : ""}
                        {trend === "flat" ? "0.00" : rate.change.toFixed(2)}%
                      </span>
                    )}
                  </div>
                  <motion.div
                    key={rate.price}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mt-1 ${font} text-xl font-bold text-card-foreground`}
                  >
                    {format(rate.price)}
                  </motion.div>
                </li>
              );
            })}
          </motion.ul>
        </AnimatePresence>
      </div>
    </section>
  );
}
