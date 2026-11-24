import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { api } from "./client";
import type { MetalPrices } from "@/types/prices";

// Metal prices of a country (e.g. "AE"). Public (no token) and cached across
// all requests for 5 minutes, per country and language (labels are
// localized). Refresh early with revalidateTag("metal-prices")
export const getMetalPrices = cache(
  async (countryCode: string): Promise<MetalPrices | null> => {
    try {
      const res = await api.get<{ data: MetalPrices }>("/v1/prices", {
        auth: false,
        query: { country: countryCode.toUpperCase() },
        next: { revalidate: 300, tags: ["metal-prices"] },
      });
      return res.data;
    } catch (error) {
      unstable_rethrow(error);
      console.error(`failed to load metal prices of ${countryCode}`, error);
      return null;
    }
  },
);
