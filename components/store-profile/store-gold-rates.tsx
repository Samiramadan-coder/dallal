import { getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import type { StoreGoldPrice } from "@/types/store-page";

// The store's gold price per gram and karat, from the store API: today's
// price plus the store's usual making charge for that karat (when it set one)
export default async function StoreGoldRates({
  prices,
}: {
  prices: StoreGoldPrice[];
}) {
  const [locale, t] = await Promise.all([
    getLocale(),
    getTranslations("StoreProfile.rates"),
  ]);

  // The country has no published gold price yet
  if (prices.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("unavailable")}</p>;
  }

  return (
    <>
      <dl className="grid grid-cols-2 gap-3 sm:auto-cols-fr sm:grid-flow-col">
        {prices.map((price) => (
          <div key={price.karat} className="rounded-xl bg-[#F5EFE0] px-3.5 py-3">
            <dt className="text-xs font-bold text-[#8B6914]">{price.label}</dt>
            <dd className={cn(headingFont(locale), "mt-1 text-lg font-bold")}>
              {price.total_per_gram.formatted}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                {t("perGram")}
              </span>
            </dd>
            {price.making_per_gram && (
              <dd className="mt-0.5 text-[11px] text-muted-foreground">
                {t("breakdown", {
                  price: price.price_per_gram.formatted,
                  making: price.making_per_gram.formatted,
                })}
              </dd>
            )}
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">
        {prices.some((price) => price.making_per_gram) ? t("note") : t("noteNoMaking")}
      </p>
    </>
  );
}
