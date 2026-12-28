import { ArrowRight, CirclePause } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { headingFont } from "@/constants/marketplace";
import { searchListings } from "@/lib/api/listings";
import ListingTile from "@/components/listing/listing-tile";
import ListingCard from "@/components/reusable/listing-card";
import type { Listing } from "@/types/listing";

import Section from "./section";

// Newest listings of other sellers, when the API sent none (similar_listings);
// none when the search fails
async function otherListings(storeId: number) {
  try {
    const { data } = await searchListings({ sort: "newest", per_page: 12 });
    return data
      .filter((l) => l.seller.type !== "store" || l.seller.id !== storeId)
      .slice(0, 4);
  } catch (error) {
    unstable_rethrow(error);
    console.error("[store] failed to load other listings", error);
    return [];
  }
}

// A paused or suspended store (also a suspended owner's, DH-150): the same
// "currently unavailable" for all, never why, and other stores' listings
export default async function StoreUnavailable({
  storeId,
  name,
  similarListings = [],
}: {
  storeId: number;
  name: string;
  // The API's similar listings of other stores
  similarListings?: Listing[];
}) {
  const [locale, t] = await Promise.all([
    getLocale(),
    getTranslations("StoreProfile.unavailable"),
  ]);
  const font = headingFont(locale);
  // Two shapes: whole listings from the API, search cards from the fallback
  const similar = similarListings.length
    ? similarListings
        .slice(0, 4)
        .map((listing) => <ListingTile key={listing.id} listing={listing} />)
    : (await otherListings(storeId)).map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ));

  return (
    <>
      <section
        aria-labelledby="unavailable-title"
        className="flex flex-col items-center rounded-2xl border border-dashed border-[#e2d9c6] bg-white/70 px-6 py-12 text-center"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-[#fbf5e6] text-[#C9A24D]">
          <CirclePause className="size-6" aria-hidden />
        </span>
        <h2
          id="unavailable-title"
          className={cn(font, "mt-4 text-2xl font-bold text-foreground")}
        >
          {t("title")}
        </h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {t("body", { name })}
        </p>
        <Link
          href="/nearby-stores"
          className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#1B6B4A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#165a3e]"
        >
          {t("browse")}
          <ArrowRight className="size-4 rtl:rotate-180" />
        </Link>
      </section>

      {similar.length > 0 && (
        <Section id="similar-title" title={t("similar")} font={font}>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((card) => (
              <li key={card.key} className="flex [&>article]:flex-1">
                {card}
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
