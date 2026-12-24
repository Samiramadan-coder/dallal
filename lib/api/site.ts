import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import type { SiteData } from "@/types/site";

import { api } from "./client";
import { getCountryCode } from "./selected-country";

// GET /v1/site (DH-159): what the admin set for the country, i.e. the enabled
// home blocks in order, the active banners and the featured categories.
// Public, cached for a minute. null when it fails: callers keep their defaults
export const getSite = cache(async (): Promise<SiteData | null> => {
  const country = (await getCountryCode()).toUpperCase();
  try {
    const res = await api.get<{ data: SiteData }>("/v1/site", {
      auth: false,
      next: { revalidate: 60, tags: ["site"] },
      query: { country },
    });
    return res.data;
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[site] failed to load the site settings of ${country}`, error);
    return null;
  }
});
