"use client";

import { useMemo, useSyncExternalStore } from "react";
import { useLocale } from "next-intl";
import type { Metal, MetalRate } from "@/constants/marketplace";
import { toMetalRates } from "@/lib/metal-rates";
import { useMetalPrices } from "@/providers/metal-prices";

// Metal prices per gram in the browse country's currency, from the API
// (via the country layout), so a country switch updates them everywhere.
// A metal's list can be empty (API down, metal not priced there)
export function useMetalRates(): Record<Metal, MetalRate[]> {
  const prices = useMetalPrices();
  return useMemo(() => toMetalRates(prices), [prices]);
}

const noSubscribe = () => () => {};

// When the API last updated the prices ("24 Nov, 11:59 PM"), in the viewer's
// time zone. null on the server and while hydrating (the server's time zone
// isn't the viewer's) and when there are no prices
export function usePricesUpdatedAt(): string | null {
  const prices = useMetalPrices();
  const locale = useLocale();
  const isClient = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

  if (!isClient || !prices?.updated_at) return null;
  const date = new Date(prices.updated_at);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString(locale === "ar" ? "ar-AE" : "en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
