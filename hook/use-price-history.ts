"use client";

import { useEffect, useState } from "react";
import type { Metal, PriceRange } from "@/constants/marketplace";
import { useCountryParam } from "@/i18n/navigation";
import type { PriceHistory } from "@/types/prices";

type Result = { key: string; history: PriceHistory | null; error: boolean };

// Price history of a metal/karat in the browse country, refetched when any of
// them changes. While loading it keeps the previous history, so the chart
// doesn't flash empty. No karat (no prices) or country → nothing is fetched
export function usePriceHistory(
  metal: Metal,
  karat: string | undefined,
  range: PriceRange,
) {
  const country = useCountryParam();
  const key =
    karat && country
      ? new URLSearchParams({ country, metal, karat, range }).toString()
      : null;
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    fetch(`/api/prices/history?${key}`, { signal: controller.signal })
      .then((res) =>
        res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`)),
      )
      .then((history: PriceHistory) =>
        setResult({ key, history, error: false }),
      )
      .catch(() => {
        if (!controller.signal.aborted) {
          setResult({ key, history: null, error: true });
        }
      });
    return () => controller.abort();
  }, [key]);

  const current = result?.key === key ? result : null;
  return {
    history: current ? current.history : (result?.history ?? null),
    loading: !!key && !current,
    error: current?.error ?? false,
  };
}
