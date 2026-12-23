import Image from "@/components/reusable/app-image";
import Price from "@/components/reusable/price";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { getMetalPrices } from "@/lib/api/prices";
import { getCountryCode, getSelectedCountry } from "@/lib/api/selected-country";
import { currencyLabel } from "@/lib/currency";
import { toMetalRates } from "@/lib/metal-rates";
import { ArrowRight, BadgeCheck, MapPin, Star } from "lucide-react";
import { headingFont, stores } from "@/constants/marketplace";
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

// Mock: each store's distance and usual making charge (percent).
const nearby = [
  { slug: "al-faris-jewellers", distance: 4, making: 6 },
  { slug: "premium-timepieces", distance: 21, making: 9 },
  { slug: "gulf-bullion", distance: 38, making: 3 },
  { slug: "diamond-house-ad", distance: 142, making: 8 },
];

export default async function NearbyStores() {
  const locale = await getLocale();
  const t = await getTranslations("MetalPrices.stores");
  const tCities = await getTranslations("Cities");
  const [country, prices] = await Promise.all([
    getSelectedCountry(),
    // Same cached request as the country layout's
    getCountryCode().then(getMetalPrices),
  ]);
  const karats = toMetalRates(prices).gold.slice(0, 3);
  const currency = currencyLabel(country?.currency ?? "AED", locale);

  // No gold prices (API down): nothing to compare stores on
  if (karats.length === 0) return null;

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
            {nearby.map(({ slug, distance, making }) => {
              const store = stores.find((s) => s.slug === slug)!;
              return (
                <TableRow
                  key={slug}
                  className="border-[rgba(27,107,74,0.06)]"
                >
                  <TableHead
                    scope="row"
                    className="h-auto px-0 py-3 font-normal"
                  >
                      <Link
                        href={`/store/${slug}`}
                        aria-label={t("view", { name: store.name })}
                        className="group flex items-center gap-3"
                      >
                        <Image
                          src={store.logo}
                          alt=""
                          width={40}
                          height={40}
                          className="size-10 shrink-0 rounded-lg object-cover"
                        />
                        <span className="min-w-0">
                          <span className="flex items-center gap-1 font-semibold text-foreground group-hover:text-[#1B6B4A]">
                            {store.name}
                            <BadgeCheck className="size-3.5 text-[#1B6B4A]" />
                          </span>
                          <span className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                            <span className="inline-flex items-center gap-0.5">
                              <MapPin className="size-3" />
                              {tCities(store.city)} · {t("km", { value: distance })}
                            </span>
                            <span className="inline-flex items-center gap-0.5">
                              <Star className="size-3 fill-primary text-primary" />
                              {store.rating}
                            </span>
                          </span>
                        </span>
                      </Link>
                  </TableHead>
                  {karats.map((k) => (
                    <TableCell
                      key={k.label}
                      className="px-0 py-3 text-end font-semibold text-foreground"
                    >
                      <Price
                        value={Number((k.price * (1 + making / 100)).toFixed(2))}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
