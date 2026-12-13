import { cn } from "@/lib/utils";
import { getLocale, getTranslations } from "next-intl/server";
import { headingFont } from "@/constants/marketplace";
import type { MarketCategoryTile } from "@/types/market";
import CategoryTile from "./category-tile";

// The individual market's categories; each opens /market/[category]
export default async function Categories({ categories }: { categories: MarketCategoryTile[] }) {
  const locale = await getLocale();
  const t = await getTranslations("Market.categories");
  const font = headingFont(locale);

  if (!categories.length) return null;

  return (
    <section aria-labelledby="categories-heading">
      <h2 id="categories-heading" className={cn(font, "mb-4 text-xl font-bold text-foreground")}>
        {t("title")}
      </h2>

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {categories.map((category) => (
          <li key={category.key}>
            <CategoryTile category={category} />
          </li>
        ))}
      </ul>
    </section>
  );
}
