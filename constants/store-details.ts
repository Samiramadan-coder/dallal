// Mock listings for /store/[slug], until the listings API is wired. The
// store itself (details, branches, gold prices, reviews summary) comes from
// the store API: see getStorePage

import { listings } from "@/constants/marketplace";

export function getStoreListings(slug: string) {
  return listings.filter((l) => l.store === slug);
}

// Other stores' listings in the store's categories (most viewed first), for
// an unavailable store's page; the listings API will provide these
export function getSimilarListings(slug: string, limit = 4) {
  const categories = new Set(getStoreListings(slug).map((l) => l.category));
  return listings
    .filter((l) => l.store !== slug && !l.reserved)
    .sort(
      (a, b) =>
        Number(categories.has(b.category)) - Number(categories.has(a.category)) ||
        b.views - a.views,
    )
    .slice(0, limit);
}
