import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";
import { routing } from "@/i18n/routing";
import { localizePath } from "@/lib/auth-routes";
import { headingFont } from "@/constants/marketplace";
import { getCategories } from "@/lib/api/catalog";
import { permanentRedirect } from "@/i18n/server-navigation";
import {
  getStoreById,
  getStorePage,
  getStoreShare,
  isFollowingStore,
} from "@/lib/api/stores";
import { StoreFollowProvider } from "@/components/store-profile/store-follow";
import { getSelectedCountry } from "@/lib/api/selected-country";
import { getStoreListings } from "@/lib/api/listings";
import { loadStoreListingParams, toStoreListingsQuery } from "@/lib/store-listing-params";
import Section, { sectionCard } from "@/components/store-profile/section";
import StoreAbout, { hasAbout } from "@/components/store-profile/store-about";
import StoreActions from "@/components/store-profile/store-actions";
import StoreBranches from "@/components/store-profile/store-branches";
import StoreGoldRates from "@/components/store-profile/store-gold-rates";
import StoreHeader from "@/components/store-profile/store-header";
import StoreJsonLd from "@/components/store-profile/store-json-ld";
import StoreLicence from "@/components/store-profile/store-licence";
import StorePolicyList, { hasPolicies } from "@/components/store-profile/store-policies";
import StoreProducts from "@/components/store-profile/store-products";
import StoreReviews from "@/components/store-profile/store-reviews";
import { getStoreReviews } from "@/lib/api/reviews";
import StoreStats from "@/components/store-profile/store-stats";
import StoreUnavailable from "@/components/store-profile/store-unavailable";

type Props = {
  params: Promise<{ country: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// No store at this slug: /store/{id} (links that only know the id) goes to
// the store's own URL, anything else is a 404. Never returns
async function toStoreOrNotFound(slug: string, locale: string): Promise<never> {
  const byId = /^\d+$/.test(slug) ? await getStoreById(Number(slug)) : null;
  if (!byId) notFound();
  return permanentRedirect({
    href: `/store/${byId.slug}`,
    locale,
    country: byId.country.toLowerCase(),
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, slug } = await params;
  const [store, locale, t, selected] = await Promise.all([
    getStorePage(country, slug),
    getLocale(),
    getTranslations("StoreProfile"),
    getSelectedCountry(),
  ]);
  // Here as well as in the page: search engines get the metadata first, so
  // this gives them a real 404, or a 308 from /store/{id} to the slug
  if (!store) return toStoreOrNotFound(slug, locale);

  // A store exists in one country only: its page has a version per
  // language, not per country (the layout's default lists every country)
  const path = `/store/${slug}`;
  const languages: Record<string, string> = {
    "x-default": localizePath(path, routing.defaultLocale, country),
  };
  for (const l of routing.locales) {
    languages[`${l}-${country.toUpperCase()}`] = localizePath(path, l, country);
  }
  const image = store.cover_url ?? store.logo_url;

  return {
    title: store.name,
    description: t("metaDescription", {
      name: store.name,
      city: store.city?.name ?? selected?.name ?? store.country,
    }),
    alternates: { canonical: localizePath(path, locale, country), languages },
    openGraph: {
      title: store.name,
      url: store.url,
      type: "website",
      ...(image && { images: [image] }),
    },
    // Nothing to buy while the store is paused or suspended
    ...(!store.available && { robots: { index: false, follow: true } }),
  };
}

// /store/[slug]: a store's public page, from the store API. The listings
// follow the URL's filters (see lib/store-listing-params)
// The newest reviews under the summary
const LATEST_REVIEWS = 6;

export default async function Page({ params, searchParams }: Props) {
  const { country, slug } = await params;
  const store = await getStorePage(country, slug);
  if (!store) return toStoreOrNotFound(slug, await getLocale());

  const [locale, t, selected] = await Promise.all([
    getLocale(),
    getTranslations("StoreProfile"),
    getSelectedCountry(),
  ]);
  const font = headingFont(locale);
  const countryName = selected?.name ?? null;

  const page = (children: React.ReactNode) => (
    <div className="min-h-screen bg-card-foreground text-foreground">
      <div className="mx-auto mt-30 flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 md:py-8">
        <StoreHeader store={store} countryName={countryName} />
        {children}
      </div>
    </div>
  );

  if (!store.available) {
    return page(
      <StoreUnavailable
        storeId={store.id}
        name={store.name}
        similarListings={store.similar_listings}
      />,
    );
  }

  const main = store.branches.find((b) => b.is_main) ?? store.branches[0];
  const filters = await loadStoreListingParams(searchParams);
  const [categories, following, share, listings, reviews] = await Promise.all([
    getCategories("merchant"),
    isFollowingStore(store.id),
    getStoreShare(store.id),
    getStoreListings(store.id, toStoreListingsQuery(filters)),
    store.reviews.count > 0 ? getStoreReviews(store.id, {}) : null,
  ]);
  // The API's tabs, named in the page's language
  const names = new Map(categories.map((c) => [c.key, c.name]));
  const tabs = listings.tabs
    .filter((tab) => tab.count > 0)
    .map((tab) => ({ key: tab.category, name: names.get(tab.category) ?? tab.category, count: tab.count }));
  // Without tabs, the matches' count stands in
  const total = tabs.reduce((sum, tab) => sum + tab.count, 0) || listings.meta.total;
  const deliversIn = store.delivers_in_country ? (countryName ?? store.country) : null;

  return page(
    <>
      <StoreJsonLd store={store} />

      <StoreFollowProvider
        storeId={store.id}
        slug={store.slug}
        initialFollowing={following}
        initialFollowers={store.trust.followers_count}
      >
        <div className={cn(sectionCard, "p-3.5")}>
          <StoreActions
            store={{
              id: store.id,
              slug: store.slug,
              name: store.name,
              phone: main?.phone ?? null,
              location: main ? { lat: main.lat, lng: main.lng } : null,
              shareUrl: share?.url ?? store.url,
              qrUrl: share?.qr_svg_url ?? null,
            }}
          />
        </div>

        <StoreStats trust={store.trust} reviews={store.reviews} />
      </StoreFollowProvider>

      <Section id="rates-title" title={t("rates.title")} font={font}>
        <StoreGoldRates prices={store.gold_prices} />
      </Section>

      <Section
        id="products-title"
        title={t("products.title")}
        aside={t("products.listings", { count: total })}
        font={font}
      >
        <StoreProducts
          storeName={store.name}
          listings={listings.data}
          meta={listings.meta}
          tabs={tabs}
          total={total}
        />
      </Section>

      {store.branches.length > 0 && (
        <Section
          id="branches-title"
          title={t("branches.title", { count: store.branches.length })}
          aside={t("branches.locations", { count: store.branches.length })}
          font={font}
        >
          <StoreBranches storeName={store.name} branches={store.branches} />
        </Section>
      )}

      {hasPolicies(store.policies, deliversIn) && (
        <Section id="policies-title" title={t("policies.title")} font={font}>
          <StorePolicyList policies={store.policies} deliversIn={deliversIn} />
        </Section>
      )}

      {hasAbout(store) && (
        <Section id="about-title" title={t("about.title", { name: store.name })} font={font}>
          <StoreAbout store={store} />
        </Section>
      )}

      <Section id="reviews-title" title={t("reviews.title")} font={font}>
        <StoreReviews reviews={store.reviews} list={reviews?.data.slice(0, LATEST_REVIEWS)} storeName={store.name} />
      </Section>

      {store.licence && (
        <Section id="licence-title" title={t("licence.title")} font={font}>
          <StoreLicence licence={store.licence} countryName={countryName} />
        </Section>
      )}
    </>,
  );
}
