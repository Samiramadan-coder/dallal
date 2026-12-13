import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import CategoryIcon from "@/components/reusable/category-icon";
import ListingCard from "@/components/reusable/listing-card";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { getHome } from "@/lib/api/home";
import SectionHeading from "./section-heading";

export default async function MarketTeaser() {
  const [t, tCount, home] = await Promise.all([
    getTranslations("Home.market"),
    getTranslations("Browse.toolbar"),
    getHome(),
  ]);
  const categories =
    home?.categories.filter((c) => c.audience === "individual_market") ?? [];
  const listings = home?.individual_market.slice(0, 4) ?? [];

  if (!categories.length) return null;

  return (
    <section
      aria-labelledby="market-teaser-title"
      className="bg-background py-16 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            id="market-teaser-title"
            title={t("title")}
            description={t("description")}
          />
          <Link
            href="/market"
            className="inline-flex items-center gap-2 self-start rounded-full border border-primary/50 px-6 py-3 text-sm font-semibold text-card-foreground hover:bg-primary/12 md:self-auto"
          >
            {t("cta")}
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Link>
        </div>

        <Stagger className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => (
            <StaggerItem key={category.key}>
              <Link
                href={`/market/${category.key}`}
                className="flex h-full flex-col items-start gap-3 rounded-2xl border border-primary/20 bg-card p-5 transition-colors hover:border-primary/50"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  <CategoryIcon icon={category.icon} className="size-5" />
                </span>
                <span className="text-sm font-semibold leading-snug text-card-foreground">
                  {category.name}
                </span>
                <span className="mt-auto text-xs text-[#B9B5A6]">
                  {tCount("results", { count: category.listings_count })}
                </span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>

        {listings.length > 0 && (
          <Stagger className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {listings.map((listing) => (
              <StaggerItem key={listing.id} lift className="*:h-full">
                <ListingCard listing={listing} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}
