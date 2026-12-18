export type Metal = "gold" | "silver" | "platinum";

export type MetalRate = {
  /** As shown: "24K" for gold, "999" for others */
  label: string;
  /** As the API names it: "24", "999" */
  karat: string;
  /** Purity in percent, e.g. 99.9. */
  purity: number;
  /** Price per gram in the country's currency (from the prices API). */
  price: number;
  /** Change vs yesterday, in percent; null with no previous close (show "—") */
  change: number | null;
};

export const metals: Metal[] = ["gold", "silver", "platinum"];

export const TOLA_GRAMS = 11.6638;
// Exact troy ounce, as the calculator API uses (10 oz = 311.0348 g)
export const TROY_OUNCE_GRAMS = 31.1034768;

export const weightUnits = [
  { key: "gram", grams: 1 },
  { key: "g10", grams: 10 },
  { key: "g100", grams: 100 },
  { key: "tola", grams: TOLA_GRAMS },
  { key: "ounce", grams: TROY_OUNCE_GRAMS },
  { key: "kg", grams: 1000 },
] as const;

// Ranges the prices history API accepts, as the chart offers them
export const PRICE_RANGES = ["1d", "1w", "1m", "1y", "5y"] as const;
export type PriceRange = (typeof PRICE_RANGES)[number];

type City = "dubai" | "abuDhabi" | "ajman";

// Mock stores for the metal prices page. Replace with the stores API.
type Store = {
  slug: string;
  name: string;
  logo: string;
  /** Key in the Cities messages */
  city: City;
  rating: number;
};

export const stores: Store[] = [
  { slug: "al-faris-jewellers", name: "Al Faris Jewellers", logo: "/logos/al-faris-jewellers.webp", city: "dubai", rating: 4.8 },
  { slug: "diamond-house-ad", name: "Diamond House AD", logo: "/logos/diamond-house-ad.webp", city: "abuDhabi", rating: 4.7 },
  { slug: "premium-timepieces", name: "Premium Timepieces", logo: "/logos/premium-timepieces.webp", city: "dubai", rating: 4.6 },
  { slug: "gulf-bullion", name: "Gulf Bullion Co.", logo: "/logos/gulf-bullion.webp", city: "ajman", rating: 4.5 },
];

export function formatPrice(value: number, currency: string, locale: string) {
  const amount = value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return locale === "ar" ? `${amount} ${currency}` : `${currency} ${amount}`;
}

export function headingFont(locale: string) {
  return locale === "en" ? "font-playfair" : "";
}
