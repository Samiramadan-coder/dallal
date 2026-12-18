import { cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import ListingCard from "@/components/reusable/listing-card";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { getHome } from "@/lib/api/home";
import { searchListings } from "@/lib/api/listings";
import { getLocation } from "@/lib/api/location";
import {
  getSelectedCountry,
  getSelectedCountryCities,
} from "@/lib/api/selected-country";
import { CITY_COOKIE } from "@/lib/home/city-cookie";
import SectionHeading from "./section-heading";
import UseLocation from "./use-location";

// The home feed has no city: a picked one asks the search for its newest
async function latestInCity(cityId: number) {
  try {
    const query = { city_id: cityId, sort: "newest", per_page: 8 };
    return (await searchListings(query)).data;
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[home] failed to load the listings of city ${cityId}`, error);
    return [];
  }
}

export default async function LatestNearYou({ city }: { city?: string }) {
  const t = await getTranslations("Home.latestNearYou");
  const [country, cities, cookieStore] = await Promise.all([
    getSelectedCountry(),
    getSelectedCountryCities(),
    cookies(),
  ]);

  // ?city= first, then the remembered one. A city of another country
  // matches nothing, which means the whole country
  const wanted = city ?? cookieStore.get(CITY_COOKIE)?.value;
  const selected = cities.find((c) => String(c.id) === wanted);
  const listings = selected
    ? await latestInCity(selected.id)
    : ((await getHome())?.latest_near_you.slice(0, 8) ?? []);
  const askLocation = !selected && !(await getLocation());

  if (listings.length === 0) return null;

  return (
    <section
      aria-labelledby="latest-title"
      className="bg-background py-16 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <SectionHeading
            id="latest-title"
            title={t("title", { place: selected?.name ?? country?.name ?? "" })}
            description={t("description")}
          />
          <div className="flex shrink-0 items-center gap-4">
            {askLocation && <UseLocation />}
            <Link
              href={`/browse?sort=newest${selected ? `&city_id=${selected.id}` : ""}`}
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              {t("seeAll")}
              <ArrowRight className="size-4 rtl:rotate-180" />
            </Link>
          </div>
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
