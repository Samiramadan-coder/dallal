import { HOME_BLOCK_KEYS, type HomeBlockConfig } from "@/lib/home/blocks";

// Every block on, in scope order
export const DEFAULT_HOME_BLOCKS: HomeBlockConfig[] = HOME_BLOCK_KEYS.map(
  (key) => ({ key, enabled: true }),
);
