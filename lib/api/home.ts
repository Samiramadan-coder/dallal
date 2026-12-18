import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import { DEFAULT_HOME_BLOCKS } from "@/constants/home-blocks";
import { HOME_BLOCK_KEYS, type HomeBlockConfig } from "@/lib/home/blocks";
import type { HomeData } from "@/types/search";

import { api } from "./client";
import { getLocation } from "./location";
import { getCountryCode } from "./selected-country";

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

export async function getHomeBlocks(): Promise<HomeBlockConfig[]> {
  // TODO: replace with the admin Site & marketing endpoint (not in the API
  // yet). sanitize() takes its [{ key, enabled }] in the admin's order
  return sanitize(DEFAULT_HOME_BLOCKS);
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
