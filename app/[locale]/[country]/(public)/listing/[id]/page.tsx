import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import { routing } from "@/i18n/routing";
import { redirect } from "@/i18n/server-navigation";
import { localizePath } from "@/lib/auth-routes";
import { headingFont } from "@/constants/marketplace";
import { getCatalog } from "@/lib/api/catalog";
import { getListing } from "@/lib/api/listings";
import { listingSpecs } from "@/lib/listing-display";
import { mediaUrl } from "@/lib/listing-media";
import Breadcrumbs from "@/components/listing-page/breadcrumbs";
import Gallery from "@/components/listing-page/gallery";
import ListingJsonLd from "@/components/listing-page/listing-json-ld";
import PriceBox from "@/components/listing-page/price-box";
import RecordView from "@/components/listing-page/record-view";
import SellerCard from "@/components/listing-page/seller-card";
import SaveButton from "@/components/reusable/save-button";
import type { Listing } from "@/types/listing";

type Props = { params: Promise<{ country: string; id: string }> };

const DESCRIPTION_LENGTH = 160;

async function load(id: string): Promise<Listing | null> {
  const listingId = Number(id);
  if (!Number.isInteger(listingId) || listingId <= 0) return null;
  return getListing(listingId);
}

// A listing lives in one country: a version per language, not per country
function alternates(listing: Listing, locale: string) {
  const path = `/listing/${listing.id}`;
  const country = listing.country.toLowerCase();
  const languages: Record<string, string> = {
    "x-default": localizePath(path, routing.defaultLocale, country),
  };
  for (const l of routing.locales) {
    languages[`${l}-${listing.country.toUpperCase()}`] = localizePath(path, l, country);
  }
  return { canonical: localizePath(path, locale as (typeof routing.locales)[number], country), languages };
}

function summary(listing: Listing): string {
  const text = listing.description.replace(/\s+/g, " ").trim();
  return text.length > DESCRIPTION_LENGTH ? `${text.slice(0, DESCRIPTION_LENGTH - 1)}…` : text;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const [listing, locale] = await Promise.all([load(id), getLocale()]);
  if (!listing) return {};

  const cover = listing.media.find((media) => media.kind === "photo");
  const image = cover ? mediaUrl(cover.url) : null;
  const title = `${listing.title} · ${listing.price.formatted}`;

  return {
    title,
    description: summary(listing),
    alternates: alternates(listing, locale),
    openGraph: { title, description: summary(listing), type: "website", ...(image && { images: [image] }) },
    // A sold item can't be bought: keep it out of results, follow its links
    ...(listing.status === "sold" && { robots: { index: false, follow: true } }),
  };
}

// /listing/{id}: what buyers see (active, reserved or sold listings of
// open stores and verified individuals). 404 for anything else
export default async function Page({ params }: Props) {
  const { country, id } = await params;
  const listing = await load(id);
  if (!listing) notFound();

  const locale = await getLocale();
  // The listing's own country, so there's one URL per language
  if (listing.country.toLowerCase() !== country.toLowerCase()) {
    return redirect({ href: `/listing/${listing.id}`, locale, country: listing.country.toLowerCase() });
  }

  const [t, catalog] = await Promise.all([getTranslations("ListingPage"), getCatalog()]);
  const specs = listingSpecs(listing, catalog, { yes: t("yes"), no: t("no"), type: t("type") });
  const url = process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(alternates(listing, locale).canonical, process.env.NEXT_PUBLIC_SITE_URL).toString()
    : alternates(listing, locale).canonical;
  const merchant = catalog.categories.find((c) => c.key === listing.category)?.audience !== "individual_market";

  return (
    <div className="min-h-screen bg-card-foreground text-foreground">
      <ListingJsonLd listing={listing} url={url} />
      <RecordView listingId={listing.id} />
      <div className="mx-auto mt-30 max-w-7xl px-4 py-6 sm:px-6 md:py-8">
        <Breadcrumbs listing={listing} merchant={merchant} />

        <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <Gallery media={listing.media} title={listing.title} />

          <div className="flex flex-col gap-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C9A24D]">
                {listing.category_name}
              </p>
              <div className="mt-1 flex items-start justify-between gap-3">
                <h1 className={cn(headingFont(locale), "text-3xl font-bold leading-tight md:text-4xl")}>
                  {listing.title}
                </h1>
                <SaveButton
                  label={t("save")}
                  listingId={String(listing.id)}
                  className="static size-10 shrink-0 border border-[#efe8db]"
                />
              </div>
              {listing.status !== "active" && (
                <p className="mt-3 inline-block rounded-full bg-[#F2EEE6] px-3 py-1 text-xs font-bold">
                  {listing.status_label}
                </p>
              )}
            </div>

            <PriceBox listing={listing} />
            <SellerCard listing={listing} />
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          {listing.description && (
            <section aria-labelledby="description-title">
              <h2 id="description-title" className={cn(headingFont(locale), "text-2xl font-bold")}>
                {t("description")}
              </h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-[#4A4840]">{listing.description}</p>
            </section>
          )}
          {specs.length > 0 && (
            <section aria-labelledby="specs-title">
              <h2 id="specs-title" className={cn(headingFont(locale), "text-2xl font-bold")}>
                {t("specs")}
              </h2>
              <dl className="mt-3 divide-y divide-[#efe8db] rounded-2xl border border-[#efe8db] bg-white">
                {specs.map((spec) => (
                  <div key={spec.key} className="flex justify-between gap-4 px-4 py-3 text-sm">
                    <dt className="text-muted-foreground">{spec.label}</dt>
                    <dd className="text-end font-semibold">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
