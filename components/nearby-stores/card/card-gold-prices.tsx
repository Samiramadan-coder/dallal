"use client";

import { useTranslations } from "next-intl";
import type { MapGoldPrice } from "@/types/map";

// Today's price per gram, incl. the store's usual making where it has one
export default function CardGoldPrices({ prices }: { prices: MapGoldPrice[] }) {
  const t = useTranslations("NearbyStores.card");
  if (prices.length === 0) return null;

  return (
    <dl className="mt-3 grid grid-cols-3 gap-2">
      {prices.map((price) => (
        <div key={price.karat} className="rounded-lg bg-[#F5EFE0] px-2 py-1.5">
          <dt className="text-[10px] font-bold text-[#A8893A]">{price.label}</dt>
          <dd className="text-xs font-bold">
            {price.total_per_gram.formatted}
            {t("perGram")}
          </dd>
          {price.making_per_gram && (
            <dd className="text-[10px] text-muted-foreground">
              {t("making", { amount: price.making_per_gram.formatted })}
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
