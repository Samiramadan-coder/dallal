import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import type { CompareResult } from "@/types/calculator";

import { api } from "./client";

// POST /v1/calculator/compare (DH-37): how a fixed-price gold listing compares
// with the fair price. Public. null when it fails: the page leaves it out
export const getFairPriceCheck = cache(
  async (listingId: number): Promise<CompareResult | null> => {
    try {
      const res = await api.post<{ data: CompareResult }>(
        "/v1/calculator/compare",
        { listing_id: String(listingId) },
        { auth: false, skipAuthRedirect: true },
      );
      return res.data;
    } catch (error) {
      unstable_rethrow(error);
      console.error(`[fair-price] failed to compare listing ${listingId}`, error);
      return null;
    }
  },
);
