import BranchLogo from "@/components/nearby-stores/branch-logo";
import Price from "@/components/reusable/price";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { getMetalPrices } from "@/lib/api/prices";
import { getCountryCode, getSelectedCountry } from "@/lib/api/selected-country";
import { currencyLabel } from "@/lib/currency";
import { toMetalRates } from "@/lib/metal-rates";
import { ArrowRight, BadgeCheck, MapPin, Star } from "lucide-react";
import { headingFont } from "@/constants/marketplace";
import { cookies } from "next/headers";
import { getLocation } from "@/lib/api/location";
import { getMapBranches, getMapCard } from "@/lib/api/map";
import { getSelectedCountryCities } from "@/lib/api/selected-country";
import { CITY_COOKIE } from "@/lib/home/city-cookie";
import { getMapArea } from "@/lib/map-query";
import { loadNearbyParams } from "@/lib/nearby-stores-params";
import type { MapCard } from "@/types/map";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const HEAD =
  "h-auto px-0 py-2.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground";

const ROWS = 4;

// The stores the map opens on (the visitor's city, or the one they picked),
// one row per store, each with its own per-gram price from its card
async function loadStores(code: string): Promise<MapCard[]> {
  const [params, cities, location, cookieStore] = await Promise.all([
    loadNearbyParams({}),
    getSelectedCountryCities(),
    getLocation(),
    cookies(),
  ]);
  const area = getMapArea({
    params,
    country: code,
    cities,
    location,
    rememberedCity: cookieStore.get(CITY_COOKIE)?.value,
  });
  const branches = await getMapBranches(area.query);
  const seen = new Set<number>();
  const picked = (branches?.data ?? [])
    .filter((b) => !seen.has(b.store_id) && seen.add(b.store_id))
    .slice(0, ROWS);
  const from =
    typeof area.query.lat === "number" && typeof area.query.lng === "number"
      ? { lat: area.query.lat, lng: area.query.lng }
      : null;
  const cards = await Promise.all(
    picked.map((b) => getMapCard(b.id, from).catch(() => null)),
  );
  return cards.filter((card): card is MapCard => !!card);
}

export default async function NearbyStores() {
  const locale = await getLocale();
  const t = await getTranslations("MetalPrices.stores");
  const code = await getCountryCode();
  const [country, prices, stores] = await Promise.all([
    getSelectedCountry(),
    // Same cached request as the country layout's
    getMetalPrices(code),
    loadStores(code),
  ]);
  const karats = toMetalRates(prices).gold.slice(0, 3);
  const currency = currencyLabel(country?.currency ?? "AED", locale);

  // No gold prices (API down): nothing to compare stores on
  if (karats.length === 0 || stores.length === 0) return null;

  return (
    <section className="pb-10">
      <div className="rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              className={cn(
                headingFont(locale),
                "text-xl font-bold text-foreground",
              )}
            >
              {t("title")}
            </h2>
            <p className="mt-1 max-w-xl text-xs text-muted-foreground">
              {t("description", { currency })}
            </p>
          </div>
          <Link
            href="/nearby-stores"
            className="inline-flex items-center gap-1.5 self-start text-sm font-bold text-[#1B6B4A] hover:underline sm:self-auto"
          >
            {t("openMap")}
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Link>
        </div>

        <Table
          containerClassName="-mx-5 w-auto px-5 md:-mx-6 md:px-6"
          className="min-w-150"
        >
          <TableHeader>
            <TableRow className="border-[rgba(27,107,74,0.1)] hover:bg-transparent">
              <TableHead scope="col" className={HEAD}>
                <span className="sr-only">Store</span>
              </TableHead>
              {karats.map((k) => (
                <TableHead
                  key={k.label}
                  scope="col"
                  className={cn(HEAD, "text-end")}
                >
                  {k.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {stores.map(({ branch, store, gold_prices }) => {
              const rating = store.rating?.average;
              return (
                <TableRow
                  key={store.id}
                  className="border-[rgba(27,107,74,0.06)]"
                >
                  <TableHead
                    scope="row"
                    className="h-auto px-0 py-3 font-normal"
                  >
                      <Link
                        href={`/store/${store.slug}`}
                        aria-label={t("view", { name: store.name })}
                        className="group flex items-center gap-3"
                      >
                        <BranchLogo name={store.name} logo={store.logo_url} vip={store.vip} />
                        <span className="min-w-0">
                          <span className="flex items-center gap-1 font-semibold text-foreground group-hover:text-[#1B6B4A]">
                            {store.name}
                            {store.verified && (
                              <BadgeCheck className="size-3.5 text-[#1B6B4A]" />
                            )}
                          </span>
                          <span className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                            {(branch.city || branch.distance_km != null) && (
                              <span className="inline-flex items-center gap-0.5">
                                <MapPin className="size-3" />
                                {[
                                  branch.city?.name,
                                  branch.distance_km != null &&
                                    t("km", { value: Math.round(branch.distance_km * 10) / 10 }),
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </span>
                            )}
                            {rating != null && (
                              <span className="inline-flex items-center gap-0.5">
                                <Star className="size-3 fill-primary text-primary" />
                                {rating}
                              </span>
                            )}
                          </span>
                        </span>
                      </Link>
                  </TableHead>
                  {karats.map((k) => {
                    const price = gold_prices.find((p) => p.karat === k.karat);
                    return (
                      <TableCell
                        key={k.label}
                        className="px-0 py-3 text-end font-semibold text-foreground"
                      >
                        {price ? <Price value={price.total_per_gram.amount} /> : "–"}
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
