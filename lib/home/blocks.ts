// Home page blocks Admin → Site & marketing can turn on/off and reorder
export const HOME_BLOCK_KEYS = [
  "hero",
  "metalPrices",
  "categories",
  "sellBanner",
  "featured",
  "latestNearYou",
  "storesNear",
  "market",
  "verifiedStores",
  "howItWorks",
  "calculatorTeaser",
  "mobileApp",
] as const;

export type HomeBlockKey = (typeof HOME_BLOCK_KEYS)[number];
export type HomeBlockConfig = { key: HomeBlockKey; enabled: boolean };
