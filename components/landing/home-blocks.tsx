import type { ComponentType } from "react";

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
      return key === "hero" ? (
        <div key={key}>{block}</div>
      ) : (
        <Reveal key={key}>{block}</Reveal>
      );
    });
}
