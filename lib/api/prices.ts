import { cache } from "react";
import type { Locale } from "next-intl";
import { unstable_rethrow } from "next/navigation";
import { api } from "./client";
import type { Metal, PriceRange } from "@/constants/marketplace";
import type { MetalPrices, PriceHistory } from "@/types/prices";

// Metal prices of a country (e.g. "AE"). Public (no token) and cached across
// all requests for a minute, per country and language (labels are
// localized), so the ticker's 5-minute polling never shows prices much
// older than that. Refresh early with revalidateTag("metal-prices").
// `locale` is for Route Handlers, where the request's locale isn't known
export const getMetalPrices = cache(
  async (countryCode: string, locale?: Locale): Promise<MetalPrices | null> => {
    try {
      const res = await api.get<{ data: MetalPrices }>("/v1/prices", {
        auth: false,
        locale,
        query: { country: countryCode.toUpperCase() },
        next: { revalidate: 60, tags: ["metal-prices"] },
      });
      return res.data;
    } catch (error) {
      unstable_rethrow(error);
      console.error(`failed to load metal prices of ${countryCode}`, error);
      return null;
    }
  },
);

// Price history of one metal/karat over a range (see PRICE_RANGES). Cached
// like the prices. Throws on failure: its Route Handler turns that into JSON
export async function getPriceHistory(params: {
  country: string;
  metal: Metal;
  karat: string;
  range: PriceRange;
}): Promise<PriceHistory> {
  const res = await api.get<{ data: PriceHistory }>("/v1/prices/history", {
    auth: false,
    skipAuthRedirect: true,
    query: { ...params, country: params.country.toUpperCase() },
    next: { revalidate: 300, tags: ["metal-prices"] },
  });
  return res.data;
}
