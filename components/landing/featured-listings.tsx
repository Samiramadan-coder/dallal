import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import SectionHeading from "./section-heading";
import { getTranslations } from "next-intl/server";
import { getSelectedCountry } from "@/lib/api/selected-country";
import { getHome } from "@/lib/api/home";
import ListingCard from "@/components/reusable/listing-card";

export default async function FeaturedListings() {
  const t = await getTranslations("Home.featured");
  const [country, home] = await Promise.all([getSelectedCountry(), getHome()]);
  const listings = home?.featured.slice(0, 8) ?? [];

  if (!listings.length) return null;

  return (
    <section
      aria-labelledby="featured-title"
      className="bg-background py-16 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <SectionHeading
            id="featured-title"
            title={t("title")}
            description={t("description", { country: country?.name ?? "" })}
          />
          <Link
            href="/browse"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            {t("browseAll")}
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Link>
        </div>

        <Stagger className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((listing) => (
            <StaggerItem key={listing.id} lift className="*:h-full">
              <ListingCard listing={listing} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
