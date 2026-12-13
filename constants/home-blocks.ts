import { HOME_BLOCK_KEYS, type HomeBlockConfig } from "@/lib/home/blocks";

// Every block on, in scope order, except "stores near you": it still lists
// mock stores, so it stays off until there is a nearby-stores endpoint
export const DEFAULT_HOME_BLOCKS: HomeBlockConfig[] = HOME_BLOCK_KEYS.map(
  (key) => ({ key, enabled: key !== "storesNear" }),
);
