import Image from "next/image";
import type { Metadata } from "next";
import { cn } from "@/lib/utils";
import { notFound } from "next/navigation";
import { headingFont } from "@/constants/marketplace";
import { getCategories } from "@/lib/api/catalog";
import { Link } from "@/i18n/navigation";
import ListingCard from "@/components/reusable/listing-card";
import { getSimilarListings, getStoreProfile } from "@/constants/store-details";
import StoreGoldRates from "@/components/store-profile/store-gold-rates";
import { getSelectedCountry } from "@/lib/api/selected-country";
import { getLocale, getTranslations } from "next-intl/server";
import {
  ArrowRight,
  BadgeCheck,
  CircleCheck,
  CirclePause,
  Star,
} from "lucide-react";
import Section, {
  eyebrow,
  sectionCard,
} from "@/components/store-profile/section";
import StoreActions from "@/components/store-profile/store-actions";
import StoreReviews from "@/components/store-profile/store-reviews";
import StoreBranches from "@/components/store-profile/store-branches";
import StoreProducts from "@/components/store-profile/store-products";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const profile = getStoreProfile(slug);
  if (!profile) return {};

  const [t, tCities] = await Promise.all([
    getTranslations("StoreProfile"),
    getTranslations("Cities"),
  ]);
  return {
    title: profile.store.name,
    description: t("metaDescription", {
      name: profile.store.name,
      city: tCities(profile.store.city),
    }),
    // Nothing to buy while the store is unavailable
    ...(profile.details.status === "unavailable" && {
      robots: { index: false, follow: true },
    }),
  };
}

// /store/[slug]: a store's public page (from the stores map, cards, etc.).
// Mock data until the store API exists; the slug groups the store's branches
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const profile = getStoreProfile(slug);
  if (!profile) notFound();

  const [locale, t, country, categories] = await Promise.all([
    getLocale(),
    getTranslations("StoreProfile"),
    getSelectedCountry(),
    getCategories("merchant"),
  ]);
  const { store, branches, details, listings, reviews } = profile;
  const lang = locale === "ar" ? "ar" : "en";
  const font = headingFont(locale);
  // The store name in the page's language, when the store has one
  const displayName = lang === "ar" && details.nameAr ? details.nameAr : store.name;
  const number = new Intl.NumberFormat(locale);
  const joined = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(details.joined));

  const stats = [
    {
      label: t("stats.rating"),
      value: (
        <span className="inline-flex items-center gap-1.5">
          <Star className="size-4 fill-primary text-primary" />
          {store.rating}
        </span>
      ),
      hint: t("stats.reviews", { count: store.reviews }),
    },
    {
      label: t("stats.responseRate"),
      value: `${details.responseRate}%`,
      hint: t("stats.replies", { minutes: store.replyMinutes }),
    },
    {
      label: t("stats.offersKept"),
      value: `${store.offersKept}%`,
      hint: t("stats.offersKeptHint"),
    },
    { label: t("stats.itemsSold"), value: number.format(details.itemsSold) },
    { label: t("stats.followers"), value: number.format(details.followers) },
  ];

  const policies = (["returns", "certificates", "delivery"] as const).map(
    (key) => ({
      key,
      label: t(`policies.${key}`),
      text: details.policies[key][lang],
    }),
  );

  // Cover, logo and name
  const header = (
    <header className={cn(sectionCard, "overflow-hidden")}>
      <div className="relative h-40 bg-[#F2EEE6] sm:h-52">
        <Image
          src={details.cover}
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 1024px, 100vw"
          className="object-cover"
        />
      </div>
      <div className="px-5 pb-5 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-5">
          <Image
            src={store.logo}
            alt=""
            width={96}
            height={96}
            className="relative -mt-12 size-24 shrink-0 rounded-full border-4 border-primary bg-white object-cover shadow-md"
          />
          <div className="min-w-0 pt-1">
            <h1 className="flex flex-wrap items-baseline gap-x-3">
              {/* The name in the page's language first, the other beside it */}
              <span className={cn(font, "text-3xl font-bold")}>
                {displayName}
              </span>
              {details.nameAr && (
                <span
                  lang={lang === "ar" ? "en" : "ar"}
                  dir={lang === "ar" ? "ltr" : "rtl"}
                  className="text-xl text-[#4A4840]"
                >
                  {lang === "ar" ? store.name : details.nameAr}
                </span>
              )}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[rgba(27,107,74,0.08)] px-2.5 py-1 text-xs font-semibold text-[#1B6B4A]">
                <BadgeCheck className="size-3.5" />
                {t("verified")}
                {country && (
                  <span className="text-muted-foreground">
                    · {country.name}
                  </span>
                )}
              </span>
              {details.tier && (
                <span className="rounded-full bg-background px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-primary">
                  {details.tier}
                </span>
              )}
            </div>
          </div>
        </div>
        <p className="mt-4 text-sm text-[#4A4840]">
          {t("founded", { year: details.founded, joined })}
        </p>
      </div>
    </header>
  );

  const page = (children: React.ReactNode) => (
    <div className="min-h-screen bg-card-foreground text-foreground">
      <div className="mx-auto mt-30 flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 md:py-8">
        {header}
        {children}
      </div>
    </div>
  );

  // Paused or suspended: say so, and offer other stores' listings instead
  if (details.status === "unavailable") {
    const similar = getSimilarListings(slug);
    return page(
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
            {t("unavailable.title")}
          </h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            {t("unavailable.body", { name: displayName })}
          </p>
          <Link
            href="/nearby-stores"
            className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#1B6B4A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#165a3e]"
          >
            {t("unavailable.browse")}
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Link>
        </section>

        {similar.length > 0 && (
          <Section
            id="similar-title"
            title={t("unavailable.similar")}
            font={font}
          >
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {similar.map((listing) => (
                <li key={listing.id} className="flex [&>article]:flex-1">
                  <ListingCard listing={listing} />
                </li>
              ))}
            </ul>
          </Section>
        )}
      </>,
    );
  }
  return page(
    <>
      <div className={cn(sectionCard, "p-3.5")}>
        <StoreActions store={store} />
      </div>

      <dl
        className={cn(
          sectionCard,
          "grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-5",
        )}
      >
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl bg-[#F8F4EA] p-3">
            <dt className="text-xs text-[#4A4840]">{stat.label}</dt>
            <dd className={cn(font, "mt-1 text-xl font-bold")}>{stat.value}</dd>
            {stat.hint && (
              <dd className="mt-0.5 text-[11px] text-muted-foreground">
                {stat.hint}
              </dd>
            )}
          </div>
        ))}
      </dl>

      <Section id="rates-title" title={t("rates.title")} font={font}>
        <StoreGoldRates karats={details.karats} making={details.making} />
      </Section>

      <Section
        id="products-title"
        title={t("products.title")}
        aside={t("products.listings", { count: listings.length })}
        font={font}
      >
        <StoreProducts
          storeName={store.name}
          listings={listings}
          categories={categories.map(({ key, name }) => ({ key, name }))}
        />
      </Section>

      <Section
        id="branches-title"
        title={t("branches.title", { count: branches.length })}
        aside={t("branches.locations", { count: branches.length })}
        font={font}
      >
        <StoreBranches branches={branches} opensAt={details.opensAt} />
      </Section>

      <Section id="policies-title" title={t("policies.title")} font={font}>
        <dl className="grid gap-5 sm:grid-cols-2">
          {policies.map((policy) => (
            <div key={policy.key}>
              <dt className={eyebrow}>{policy.label}</dt>
              <dd className="mt-1 text-sm text-[#2A2A22]">{policy.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section
        id="about-title"
        title={t("about.title", { name: displayName })}
        font={font}
      >
        <p className="max-w-2xl leading-relaxed text-[#2A2A22]">
          {details.about[lang]}
        </p>

        {[
          {
            label: t("about.specializations"),
            items: details.specializations.map((s) => s[lang]),
          },
          { label: t("about.brands"), items: details.brands },
        ]
          .filter((group) => group.items.length > 0)
          .map((group) => (
            <div key={group.label} className="mt-5">
              <h3 className={eyebrow}>{group.label}</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-full bg-[#F5EFE0] px-3 py-1.5 text-sm text-foreground"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}

        {details.photos.length > 0 && (
          <div className="mt-5">
            <h3 className={eyebrow}>{t("about.photos")}</h3>
            <ul className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:grid-rows-2">
              {details.photos.map((photo, i) => (
                <li
                  key={photo}
                  className={cn(
                    "relative aspect-square overflow-hidden rounded-xl bg-[#F2EEE6]",
                    i === 0 && "col-span-2 sm:row-span-2 sm:aspect-auto",
                  )}
                >
                  <Image
                    src={photo}
                    alt=""
                    fill
                    sizes={i === 0 ? "(min-width: 640px) 50vw, 100vw" : "25vw"}
                    className="object-cover"
                  />
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      <Section id="reviews-title" title={t("reviews.title")} font={font}>
        <StoreReviews
          storeName={store.name}
          rating={store.rating}
          total={store.reviews}
          distribution={details.distribution}
          subScores={details.subScores}
          reviews={reviews}
        />
      </Section>

      <Section id="licence-title" title={t("licence.title")} font={font}>
        <dl className="grid gap-4 sm:grid-cols-3">
          <div>
            <dt className={eyebrow}>{t("licence.number")}</dt>
            <dd className="mt-1 font-mono text-sm" dir="ltr">
              {details.licence.masked}
            </dd>
          </div>
          <div>
            <dt className={eyebrow}>{t("licence.issuer")}</dt>
            <dd className="mt-1 text-sm">{details.licence.issuer[lang]}</dd>
          </div>
          {country && (
            <div>
              <dt className={eyebrow}>{t("licence.country")}</dt>
              <dd className="mt-1 text-sm">{country.name}</dd>
            </div>
          )}
        </dl>
        <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
          <CircleCheck className="size-3.5 text-[#1B6B4A]" />
          {t("licence.note")}
        </p>
      </Section>
    </>,
  );
}
