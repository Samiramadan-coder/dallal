import type { Metal } from "@/constants/marketplace";

export type MetalPrice = {
  /** Purity code: "24", "22"… for gold, "999", "925"… for silver/platinum */
  karat: string;
  /** Localized by Accept-Language, e.g. "Gold 24K" / "ذهب عيار 24" */
  label: string;
  price_per_gram: {
    amount: number;
    currency: string;
    /** Ready to show, e.g. "AED 392.70" / "392.70 د.إ" */
    formatted: string;
  };
  /** Change vs the price 24 hours earlier, in percent; null until a day of
   * prices exists */
  change_pct: number | null;
  updated_at: string;
};

export type MetalPrices = {
  country: string;
  currency: string;
  market_open: boolean;
  updated_at: string;
  notice: string | null;
  // A metal can be missing for a country
  prices: Partial<Record<Metal, MetalPrice[]>>;
};

export type PriceAmount = MetalPrice["price_per_gram"];

export type PriceHistory = {
  country: string;
  currency: string;
  metal: Metal;
  karat: string;
  label: string;
  range: string;
  /** Change over the range, in percent; null without enough history */
  change_pct: number | null;
  /** null with no points in the range (e.g. 1d while the market is closed) */
  high: PriceAmount | null;
  low: PriceAmount | null;
  /** Oldest first; can be one point or none for a new metal/country */
  points: { at: string; price: number }[];
};
