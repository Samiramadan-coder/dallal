"use client";

import { useTranslations } from "next-intl";
import type { MapCard } from "@/types/map";

// Offer commitment and response time, plus what the store offers
export default function CardStats({ store }: { store: MapCard["store"] }) {
  const t = useTranslations("NearbyStores");
  const stats = [
    store.offer_commitment_rate !== null &&
      t("card.commitment", { rate: store.offer_commitment_rate }),
    store.response_time_avg_minutes !== null &&
      t("card.responseTime", { minutes: store.response_time_avg_minutes }),
    store.buys_gold && t("filters.buysGold"),
    store.delivers_in_country && t("filters.delivers"),
  ].filter(Boolean);

  if (stats.length === 0) return null;

  return (
    <ul className="mt-2 flex flex-wrap gap-1.5">
      {stats.map((stat) => (
        <li
          key={String(stat)}
          className="rounded-md bg-[rgba(27,107,74,0.07)] px-2 py-0.5 text-[11px] font-semibold text-[#1B6B4A]"
        >
          {stat}
        </li>
      ))}
    </ul>
  );
}
