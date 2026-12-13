import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import { getLocale, getTranslations } from "next-intl/server";
import { getHome } from "@/lib/api/home";

// Live count of the stores' listings. Hidden if the API call fails
export default async function HeroStats() {
  const [home, locale, t] = await Promise.all([
    getHome(),
    getLocale(),
    getTranslations("Browse.hero.stats"),
  ]);
  if (!home) return null;

  const listings = home.categories
    .filter((category) => category.audience === "merchant")
    .reduce((total, category) => total + category.listings_count, 0);

  return (
    <div className="text-center">
      <p className={cn(headingFont(locale), "gold-text text-3xl font-bold")}>
        {new Intl.NumberFormat(locale).format(listings)}
      </p>
      <p className="mt-0.5 text-[10px] uppercase tracking-widest text-[rgba(245,240,232,0.45)]">
        {t("listings.label")}
      </p>
    </div>
  );
}
