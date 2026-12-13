import "server-only";

import { DEFAULT_HOME_BLOCKS } from "@/constants/home-blocks";
import { HOME_BLOCK_KEYS, type HomeBlockConfig } from "@/lib/home/blocks";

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
  // TODO: replace with the admin Site & marketing endpoint
  return sanitize(DEFAULT_HOME_BLOCKS);
}
