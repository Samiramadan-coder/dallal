import { pageSeo } from "@/lib/seo-metadata";
import { cn } from "@/lib/utils";
import { getMarket } from "@/lib/api/market";
import Safety from "@/components/market/safety";
import Hero from "@/components/market/hero";
import Categories from "@/components/market/categories";
import ListingCard from "@/components/reusable/listing-card";
import { getLocale, getTranslations } from "next-intl/server";
import { headingFont } from "@/constants/marketplace";

// A failed load shows ./error.tsx (with retry)
export default async function Page() {
  const [market, locale, t] = await Promise.all([
    getMarket(),
    getLocale(),
    getTranslations("Market"),
  ]);

  return (
    <div className="min-h-screen bg-card-foreground">
      <Hero />

      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6 md:py-10">
        <Categories categories={market.categories} />

        <section aria-labelledby="latest-heading">
          <h2
            id="latest-heading"
            className={cn(headingFont(locale), "mb-4 text-xl font-bold text-foreground")}
          >
            {t("latest.title")}
          </h2>

          {market.latest.length ? (
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {market.latest.map((listing) => (
                <li key={listing.id} className="*:h-full">
                  <ListingCard listing={listing} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center text-sm text-muted-foreground">
              {t("latest.empty")}
            </p>
          )}
        </section>

        <Safety />
      </div>
    </div>
  );
}

// Title and description: the admin's (GET /v1/seo), else ours
export const generateMetadata = () => pageSeo("market", "market");
