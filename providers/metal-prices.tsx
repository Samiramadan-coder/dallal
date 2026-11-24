"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { MetalPrices } from "@/types/prices";

// The browse country's metal prices (from the API, cached), for client
// components (ticker, calculator, prices board…) without a prop chain.
// null when the prices API is down, so consumers can hide or fall back
const MetalPricesContext = createContext<MetalPrices | null>(null);

export function MetalPricesProvider({
  prices,
  children,
}: {
  prices: MetalPrices | null;
  children: ReactNode;
}) {
  return (
    <MetalPricesContext.Provider value={prices}>
      {children}
    </MetalPricesContext.Provider>
  );
}

export function useMetalPrices() {
  return useContext(MetalPricesContext);
}
