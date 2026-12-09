import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import type { Plan } from "@/types/plans";

import { api, type RequestOptions } from "./client";
import { getCountryCode } from "./selected-country";

// Plans and prices rarely change: public (no token) and cached for an hour,
// per language and country. Refresh early with revalidateTag("plans")
const PLANS_REQUEST: RequestOptions = {
  auth: false,
  next: { revalidate: 3600, tags: ["plans"] },
};

const fetchPlans = cache(async (country: string): Promise<Plan[]> => {
  try {
    const res = await api.get<{ data: { plans: Plan[] } }>(
      `/v1/plans?country=${encodeURIComponent(country)}`,
      PLANS_REQUEST,
    );

    return res.data.plans ?? [];
  } catch (error) {
    unstable_rethrow(error);
    console.error(`failed to load the plans of ${country}`, error);
    return [];
  }
});

// Paid store plans with prices in the URL's country currency; [] on failure
export async function getPlans(): Promise<Plan[]> {
  return fetchPlans((await getCountryCode()).toUpperCase());
}
