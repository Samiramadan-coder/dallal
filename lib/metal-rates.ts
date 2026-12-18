import { metals, type Metal, type MetalRate } from "@/constants/marketplace";
import type { MetalPrice, MetalPrices } from "@/types/prices";

// Gold is graded in karats (24 = pure), other metals in fineness per mille
// (999), so new karats from the API work without a lookup table
function purity(karat: number): number {
  if (karat <= 24) return Math.min(Math.floor((karat / 24) * 1000) / 10, 99.9);
  return karat / 10;
}

function toRate(metal: Metal, p: MetalPrice): MetalRate {
  const karat = Number(p.karat);
  const valid = Number.isFinite(karat) && karat > 0;
  return {
    label: metal === "gold" && valid && karat <= 24 ? `${p.karat}K` : p.karat,
    karat: p.karat,
    purity: valid ? purity(karat) : 0,
    price: p.price_per_gram.amount,
    // Not 0: "+0.00%" would claim the price held when we just don't know
    change: p.change_pct,
  };
}

// The API's prices in the shape the UI uses. Every metal is there, empty
// when the API is down or doesn't price it, so callers must handle []
export function toMetalRates(
  prices: MetalPrices | null,
): Record<Metal, MetalRate[]> {
  const out = {} as Record<Metal, MetalRate[]>;
  for (const metal of metals) {
    out[metal] = (prices?.prices[metal] ?? []).map((p) => toRate(metal, p));
  }
  return out;
}
