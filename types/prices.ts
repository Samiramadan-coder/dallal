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
  /** Change vs the previous close, in percent */
  change_pct: number;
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
