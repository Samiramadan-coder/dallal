import Image from "@/components/reusable/app-image";
import { BadgeCheck, Coins, Truck } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import type { StorePage } from "@/types/store-page";

import { sectionCard } from "./section";

const chip =
  "inline-flex items-center gap-1 rounded-full bg-[rgba(27,107,74,0.08)] px-2.5 py-1 text-xs font-semibold text-[#1B6B4A]";

// Cover, logo, name (in the page's language, the other beside it), the
// verified badge and since when the store is on Dallal Hoolee
export default async function StoreHeader({
  store,
  countryName,
}: {
  store: StorePage;
  countryName: string | null;
}) {
  const [locale, t] = await Promise.all([
    getLocale(),
    getTranslations("StoreProfile"),
  ]);
  const lang = locale === "ar" ? "ar" : "en";
  const other = lang === "ar" ? "en" : "ar";
  const otherName = store.names[other];
  const joined = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(store.joined_at));

  return (
    <header className={cn(sectionCard, "overflow-hidden")}>
      <div className="relative h-40 bg-[#F2EEE6] sm:h-52">
        {store.cover_url && (
          <Image
            src={store.cover_url}
            alt=""
            fill
            priority
            sizes="(min-width: 1280px) 1280px, 100vw"
            className="object-cover"
          />
        )}
      </div>
      <div className="px-5 pb-5 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-5">
          {store.logo_url ? (
            <Image
              src={store.logo_url}
              alt=""
              width={96}
              height={96}
              className="relative -mt-12 size-24 shrink-0 rounded-full border-4 border-primary bg-white object-cover shadow-md"
            />
          ) : (
            <span
              aria-hidden
              className={cn(
                headingFont(locale),
                "relative -mt-12 flex size-24 shrink-0 items-center justify-center rounded-full border-4 border-primary bg-[#0D3525] text-3xl font-bold text-[#C9A445] shadow-md",
              )}
            >
              {store.name.trim()[0]?.toUpperCase()}
            </span>
          )}
          <div className="min-w-0 pt-1">
            <h1 className="flex flex-wrap items-baseline gap-x-3">
              <span className={cn(headingFont(locale), "text-3xl font-bold")}>
                {store.name}
              </span>
              {otherName && otherName !== store.name && (
                <span
                  lang={other}
                  dir={other === "ar" ? "rtl" : "ltr"}
                  className="text-xl text-[#4A4840]"
                >
                  {otherName}
                </span>
              )}
            </h1>
            <div className="mt-2 flex flex-wrap gap-2">
              {store.verified && (
                <p className={chip}>
                  <BadgeCheck className="size-3.5" aria-hidden />
                  {t("verified")}
                  {countryName && (
                    <span className="text-muted-foreground">· {countryName}</span>
                  )}
                </p>
              )}
              {/* What the store offers besides its listings; not while it
                  takes no orders */}
              {store.available && store.buys_gold && (
                <p className={chip}>
                  <Coins className="size-3.5" aria-hidden />
                  {t("buysGold")}
                </p>
              )}
              {store.available && store.delivers_in_country && (
                <p className={chip}>
                  <Truck className="size-3.5" aria-hidden />
                  {t("delivers")}
                </p>
              )}
            </div>
          </div>
        </div>
        <p className="mt-4 text-sm text-[#4A4840]">
          {store.founded_year
            ? t("founded", { year: store.founded_year, joined })
            : t("joined", { joined })}
        </p>
      </div>
    </header>
  );
}
