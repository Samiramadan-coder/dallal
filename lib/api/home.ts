import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import { DEFAULT_HOME_BLOCKS } from "@/constants/home-blocks";
import {
  HOME_BLOCK_KEYS,
  type HomeBlockConfig,
  type HomeBlockKey,
} from "@/lib/home/blocks";
import type { HomeData } from "@/types/search";
import type { SiteBlockKey } from "@/types/site";

import { api } from "./client";
import { getLocation } from "./location";
import { getCountryCode } from "./selected-country";
import { getSite } from "./site";

// The admin's block keys (GET /v1/site) → ours
const FROM_SITE: Record<SiteBlockKey, HomeBlockKey> = {
  hero: "hero",
  prices: "metalPrices",
  categories: "categories",
  featured: "featured",
  latest_near_you: "latestNearYou",
  verified_shops: "verifiedStores",
  individual_market: "market",
  sell_gold: "sellBanner",
};

// Blocks the admin doesn't manage: they keep their place at the end
const STATIC_BLOCKS: HomeBlockKey[] = ["howItWorks", "calculatorTeaser", "mobileApp"];

// Drops unknown keys and repeats, and keeps the hero on top
function sanitize(blocks: HomeBlockConfig[]): HomeBlockConfig[] {
  const seen = new Set<string>();
  const known = blocks.filter(({ key }) => {
    if (!HOME_BLOCK_KEYS.includes(key) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return known.sort((a, b) => Number(b.key === "hero") - Number(a.key === "hero"));
}

// The blocks the admin enabled, in their order, then the static ones. Our
// defaults when /v1/site fails
export async function getHomeBlocks(): Promise<HomeBlockConfig[]> {
  const site = await getSite();
  if (!site) return sanitize(DEFAULT_HOME_BLOCKS);

  const managed = site.blocks
    .map(({ key }) => FROM_SITE[key])
    .filter(Boolean)
    .map((key) => ({ key, enabled: true }));
  return sanitize([
    ...managed,
    ...STATIC_BLOCKS.map((key) => ({ key, enabled: true })),
  ]);
}

// Everything the home blocks list, in one request per render. Public and
// cached for a minute. null when it fails: the blocks using it hide
export const getHome = cache(async (): Promise<HomeData | null> => {
  const [country, location] = await Promise.all([getCountryCode(), getLocation()]);
  try {
    const res = await api.get<{ data: HomeData }>("/v1/home", {
      auth: false,
      next: { revalidate: 60, tags: ["listings"] },
      query: { country: country.toUpperCase(), ...location },
    });
    return res.data;
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[home] failed to load the home page of ${country}`, error);
    return null;
  }
});
