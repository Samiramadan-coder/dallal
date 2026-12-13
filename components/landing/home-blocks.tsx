import { Suspense, type ComponentType } from "react";

import Reveal from "@/components/motion/reveal";
import type { HomeBlockConfig, HomeBlockKey } from "@/lib/home/blocks";

import Hero from "./hero";
import SellGold from "./sell-gold";
import MobileApp from "./mobile-app";
import Categories from "./categories";
import StoresNear from "./stores-near";
import HowItWorks from "./how-it-works";
import MetalPrices from "./metal-prices";
import MarketTeaser from "./market-teaser";
import VerifiedStores from "./verified-stores";
import LatestNearYou from "./latest-near-you";
import FeaturedListings from "./featured-listings";
import CalculatorTeaser from "./calculator-teaser";
import BlockSkeleton, { type BlockSkeletonVariant } from "./block-skeleton";

const blockComponents: Record<HomeBlockKey, ComponentType<{ city?: string }>> = {
  hero: Hero,
  metalPrices: MetalPrices,
  categories: Categories,
  sellBanner: SellGold,
  featured: FeaturedListings,
  latestNearYou: LatestNearYou,
  storesNear: StoresNear,
  verifiedStores: VerifiedStores,
  market: MarketTeaser,
  howItWorks: HowItWorks,
  calculatorTeaser: CalculatorTeaser,
  mobileApp: MobileApp,
};

// The blocks that wait on the API stream in behind a skeleton, so a slow
// answer never holds back the hero and the prices
const skeletons: Partial<Record<HomeBlockKey, BlockSkeletonVariant>> = {
  categories: "tiles",
  sellBanner: "banner",
  featured: "cards",
  latestNearYou: "cards",
  storesNear: "cards",
  verifiedStores: "cards",
  market: "cards",
};

export default function HomeBlocks({
  blocks,
  city,
}: {
  blocks: HomeBlockConfig[];
  city?: string;
}) {
  return blocks
    .filter((block) => block.enabled)
    .map(({ key }) => {
      const Block = blockComponents[key];
      // Only the latest listings depend on the city
      const block = <Block {...(key === "latestNearYou" ? { city } : {})} />;
      // The hero animates its own parts on load
      if (key === "hero") return <div key={key}>{block}</div>;

      const variant = skeletons[key];
      return (
        <Reveal key={key}>
          {variant ? (
            <Suspense fallback={<BlockSkeleton variant={variant} />}>{block}</Suspense>
          ) : (
            block
          )}
        </Reveal>
      );
    });
}
