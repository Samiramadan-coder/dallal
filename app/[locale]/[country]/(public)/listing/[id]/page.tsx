import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import { permanentRedirect } from "@/i18n/server-navigation";
import { headingFont } from "@/constants/marketplace";
import { getCatalog } from "@/lib/api/catalog";
import { listingSpecs } from "@/lib/listing-display";
import { pageSpecs } from "@/lib/listing-specs";
import {
  listingAlternates,
  listingSummary,
  loadListing,
  loadListingStore,
} from "@/lib/listing-page";
import ActionsBar from "@/components/listing-page/actions-bar";
import AmlNotice from "@/components/listing-page/aml-notice";
import Badges from "@/components/listing-page/badges";
import Breadcrumbs from "@/components/listing-page/breadcrumbs";
import Description from "@/components/listing-page/description";
import FairPriceCheck from "@/components/listing-page/fair-price-check";
import Gallery from "@/components/listing-page/gallery";
import ListingJsonLd from "@/components/listing-page/listing-json-ld";
import MetaLine from "@/components/listing-page/meta-line";
import PriceBox from "@/components/listing-page/price-box";
import RelatedListings from "@/components/listing-page/related-listings";
import SafetyTips from "@/components/listing-page/safety-tips";
import SellerCard from "@/components/listing-page/seller-card";
import Specs from "@/components/listing-page/specs";
import UnavailableNotice from "@/components/listing-page/unavailable-notice";
import ListingTile from "@/components/listing/listing-tile";
import ListingCard from "@/components/reusable/listing-card";
import { availableUnits } from "@/lib/listing-units";

type Props = { params: Promise<{ country: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, id } = await params;
  const [listing, locale] = await Promise.all([loadListing(id), getLocale()]);
  // Here as well as in the page: search engines get the metadata before the
  // page streams, so this is what gives them a real 404 / 308 status
  if (!listing) notFound();
  if (listing.country.toLowerCase() !== country.toLowerCase()) {
    return permanentRedirect({
      href: `/listing/${listing.id}`,
      locale,
      country: listing.country.toLowerCase(),
    });
  }

  const title = `${listing.title} · ${listing.price.formatted}`;
  const description = listingSummary(listing);
  const alternates = listingAlternates(listing, locale);

  return {
    title,
    description,
    alternates,
    // The images come from ./opengraph-image
    openGraph: {
      title,
      description,
      type: "website",
      url: alternates.canonical,
    },
    twitter: { card: "summary_large_image", title, description },
    // Nothing to buy: keep it out of results, follow its links
    ...((listing.status === "sold" || listing.seller.available === false) && {
      robots: { index: false, follow: true },
    }),
  };
}

// /listing/{id}: what buyers see (active, reserved or sold listings of
// open stores and verified individuals). 404 for anything else
export default async function Page({ params }: Props) {
  const { country, id } = await params;
  const listing = await loadListing(id);
  if (!listing) notFound();

  const locale = await getLocale();
  // The listing's own country, so there's one URL per language
  if (listing.country.toLowerCase() !== country.toLowerCase()) {
    return permanentRedirect({
      href: `/listing/${listing.id}`,
      locale,
      country: listing.country.toLowerCase(),
    });
  }

  const [t, catalog, store] = await Promise.all([
    getTranslations("ListingPage"),
    getCatalog(),
    loadListingStore(listing),
  ]);
  const rows = listingSpecs(listing, catalog, {
    yes: t("yes"),
    no: t("no"),
    type: t("type"),
  });
  const specs = pageSpecs(listing, rows, {
    category: t("category"),
    percent: (percent) => t("price.makingPercent", { percent }),
    perGram: (price) => t("price.makingPerGram", { price }),
  });
  const path = listingAlternates(listing, locale).canonical;
  const url = process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(path, process.env.NEXT_PUBLIC_SITE_URL).toString()
    : path;
  const merchant =
    catalog.categories.find((c) => c.key === listing.category)?.audience !==
    "individual_market";

  const unavailable =
    listing.seller.available === false || store?.store?.available === false;
  const branches = store?.store?.branches ?? [];
  const branch =
    branches.find((b) => b.id === listing.branch?.id) ??
    branches.find((b) => b.is_main);

  return (
    <div className="min-h-screen bg-card-foreground text-foreground">
      <ListingJsonLd
        listing={listing}
        url={url}
        sellerReviews={store?.store?.reviews}
        unavailable={unavailable}
      />
      <div className="mx-auto mt-30 max-w-7xl px-4 pt-6 pb-28 sm:px-6 lg:pb-12">
        <Breadcrumbs listing={listing} merchant={merchant} />

        {/* One column on phones: gallery, price and actions, then the rest */}
        <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="flex min-w-0 flex-col gap-6 lg:col-start-1 lg:row-start-1">
            <Gallery media={listing.media} title={listing.title} />
            <header className="flex flex-col gap-3">
              <Badges listing={listing} />
              <h1
                className={cn(
                  headingFont(locale),
                  "text-2xl font-bold leading-snug text-balance sm:text-3xl",
                )}
              >
                {listing.title}
              </h1>
              <MetaLine listing={listing} />
            </header>
          </div>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-37 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
            {unavailable ? (
              <UnavailableNotice name={listing.seller.name ?? ""} />
            ) : (
              <>
                <PriceBox listing={listing} />
                <ActionsBar
                  listingId={listing.id}
                  title={listing.title}
                  path={path}
                  price={listing.price}
                  isStore={listing.seller.type === "store"}
                  phone={branch?.phone ?? null}
                  contact={listing.status !== "sold"}
                  available={availableUnits(listing)}
                />
                <FairPriceCheck listing={listing} />
              </>
            )}
            <SellerCard
              listing={listing}
              store={store}
              showBranch={!unavailable}
            />
            {!unavailable && <AmlNotice listing={listing} />}
          </aside>

          <div className="flex min-w-0 flex-col gap-8 lg:col-start-1 lg:row-start-2">
            {listing.description && <Description text={listing.description} />}
            <Specs specs={specs} />
            <SafetyTips tips={listing.safety_tips ?? []} />
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-10">
          {!unavailable && (
            <RelatedListings id="more-title" title={t("related.store")}>
              {(store?.more ?? []).map((item) => (
                <ListingTile key={item.id} listing={item} />
              ))}
            </RelatedListings>
          )}
          <RelatedListings id="similar-title" title={t("related.similar")}>
            {(listing.similar ?? []).slice(0, 8).map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </RelatedListings>
        </div>
      </div>
    </div>
  );
}
