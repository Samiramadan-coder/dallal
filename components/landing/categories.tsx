import Image from "@/components/reusable/app-image";
import { Link } from "@/i18n/navigation";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import SectionHeading from "./section-heading";
import { getCategories } from "@/lib/api/catalog";
import { getHome } from "@/lib/api/home";
import { getSite } from "@/lib/api/site";
import { headingFont } from "@/constants/marketplace";
import { getLocale, getTranslations } from "next-intl/server";

// Placeholder until every category gets an image from the API
const FALLBACK_IMAGE = "/listing-necklace.webp";

export default async function Categories() {
  const locale = await getLocale();
  const t = await getTranslations("Home.categories");
  const tCount = await getTranslations("Browse.toolbar");
  const [merchant, home, site] = await Promise.all([
    getCategories("merchant"),
    getHome(),
    getSite(),
  ]);
  // The admin's featured categories, in their order (GET /v1/site), else
  // every store category
  const featured = site?.featured_categories ?? [];
  const categories = featured.length
    ? featured.flatMap((f) => {
        const category = merchant.find((c) => c.key === f.key);
        return category ? [{ ...category, image: f.image_url ?? category.image }] : [];
      })
    : merchant;
  const counts = new Map(
    home?.categories.map((c) => [c.key, c.listings_count]),
  );

  return (
    <section
      aria-labelledby="merchant-categories-title"
      className="bg-background py-16 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8">
          <SectionHeading
            id="merchant-categories-title"
            title={t("title")}
            description={t("description")}
          />
        </div>

        <Stagger className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {categories.map((category) => (
            <StaggerItem key={category.key} lift>
              <Link
                href={`/browse?category=${category.key}`}
                className="group relative block aspect-4/5 overflow-hidden rounded-2xl border border-primary/20"
              >
                <Image
                  src={category.image ?? FALLBACK_IMAGE}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-[linear-gradient(to_top,color-mix(in_srgb,var(--background)_92%,transparent),color-mix(in_srgb,var(--background)_5%,transparent)_60%)]" />
                <span
                  className={`absolute inset-x-0 bottom-0 p-4 ${headingFont(locale)} text-lg font-bold leading-tight text-card-foreground`}
                >
                  {category.name}
                  {counts.has(category.key) && (
                    <span className="mt-1 block text-xs font-medium opacity-75">
                      {tCount("results", { count: counts.get(category.key)! })}
                    </span>
                  )}
                </span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
