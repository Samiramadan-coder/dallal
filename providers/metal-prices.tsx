"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLocale } from "next-intl";
import { useCountryParam } from "@/i18n/navigation";
import type { MetalPrices } from "@/types/prices";

// How often open pages refetch the prices (ticker, boards, calculator…)
const POLL_INTERVAL = 5 * 60 * 1000;

// The browse country's metal prices (from the API, cached), for client
// components (ticker, calculator, prices board…) without a prop chain.
// null when the prices API is down, so consumers can hide or fall back
const MetalPricesContext = createContext<MetalPrices | null>(null);

// Starts from the server's prices, then refetches them every 5 minutes while
// the tab is visible (and right away when it comes back after that long), so
// open pages stay current without a reload. A failed refetch keeps the last
// prices: stale prices beat an empty ticker
export function MetalPricesProvider({
  prices: initial,
  children,
}: {
  prices: MetalPrices | null;
  children: ReactNode;
}) {
  const country = useCountryParam();
  const locale = useLocale();
  // Polled prices, tied to the server prices they replace: a navigation
  // (country or language switch) brings new server prices, which win
  const [polled, setPolled] = useState<{
    from: MetalPrices | null;
    prices: MetalPrices;
  } | null>(null);
  const prices = polled?.from === initial ? polled.prices : initial;
  const lastFetch = useRef(0);

  useEffect(() => {
    if (!country) return;
    lastFetch.current = Date.now();
    let controller: AbortController | null = null;
    const query = new URLSearchParams({ country, locale }).toString();

    const refresh = () => {
      controller?.abort();
      controller = new AbortController();
      lastFetch.current = Date.now();
      fetch(`/api/prices?${query}`, { signal: controller.signal })
        .then((res) =>
          res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`)),
        )
        .then((next: MetalPrices) => setPolled({ from: initial, prices: next }))
        .catch(() => {});
    };

    const timer = setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, POLL_INTERVAL);

    const onVisible = () => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastFetch.current >= POLL_INTERVAL
      ) {
        refresh();
      }
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      controller?.abort();
    };
  }, [country, locale, initial]);

  return (
    <MetalPricesContext.Provider value={prices}>
      {children}
    </MetalPricesContext.Provider>
  );
}

export function useMetalPrices() {
  return useContext(MetalPricesContext);
}
