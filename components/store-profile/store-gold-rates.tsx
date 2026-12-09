"use client";

import { cn } from "@/lib/utils";
import { useLocale, useTranslations } from "next-intl";
import { useCurrency } from "@/hook/use-currency";
import { headingFont } from "@/constants/marketplace";
import { useMetalRates, usePricesUpdatedAt } from "@/hook/use-metal-rates";

// The store's gold price per karat: today's live price (prices API, in the
// browse currency) plus the store's usual making charge
export default function StoreGoldRates({
  karats,
  making,
}: {
  karats: string[];
  making: number;
}) {
  const locale = useLocale();
  const t = useTranslations("StoreProfile.rates");
  const { format } = useCurrency();
  const updatedAt = usePricesUpdatedAt();
  const rates = useMetalRates().gold.filter((r) => karats.includes(r.karat));

  // API down, or the country prices none of the store's karats
  if (rates.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("unavailable")}</p>;
  }

  return (
    <>
      <dl className="grid grid-cols-2 gap-3 sm:auto-cols-fr sm:grid-flow-col">
        {rates.map((rate) => (
          <div key={rate.karat} className="rounded-xl bg-[#F5EFE0] px-3.5 py-3">
            <dt className="text-xs font-bold text-[#8B6914]">{rate.label}</dt>
            <dd className={cn(headingFont(locale), "mt-1 text-lg font-bold")}>
              {format(rate.price * (1 + making / 100), undefined, 0)}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                {t("perGram")}
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#1B6B4A]">
          <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-[#3DAF77]" />
          {t("live")}
        </span>
        {t("note", { making })}
        {updatedAt && <span>{t("updated", { time: updatedAt })}</span>}
      </p>
    </>
  );
}
