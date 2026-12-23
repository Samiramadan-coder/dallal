import Image from "@/components/reusable/app-image";
import { MapPin, Store } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { headingFont } from "@/constants/marketplace";
import { Link } from "@/i18n/navigation";
import { getCountries } from "@/lib/api/global";
import { cn } from "@/lib/utils";
import type { FollowedStore } from "@/types/store-page";

import UnfollowButton from "./unfollow-button";

// The stores the user follows (GET /v1/my/followed-stores). Each links to
// its page in its own country, which can differ from the one browsed
export default async function FollowedStores({ stores }: { stores: FollowedStore[] }) {
  const [t, countries, locale] = await Promise.all([
    getTranslations("Account.pages.saved.following"),
    getCountries(),
    getLocale(),
  ]);
  const font = headingFont(locale);
  const countryName = (code: string) =>
    countries.find((c) => c.code.toUpperCase() === code.toUpperCase())?.name ?? code;

  return (
    <section aria-labelledby="following-title">
      <h2 id="following-title" className="sr-only">
        {t("title")}
      </h2>

      {stores.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-[rgba(27,107,74,0.2)] bg-white px-6 py-14 text-center">
          <Store className="size-8 text-[#C9A445]" aria-hidden />
          <p className="mt-3 text-sm text-[#8A8678]">{t("empty")}</p>
          <Link
            href="/nearby-stores"
            className="mt-4 rounded-xl bg-[#071E14] px-5 py-2 text-sm font-bold text-[#C9A445] hover:bg-[#0D3525]"
          >
            {t("browse")}
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {stores.map((store) => (
            <li
              key={store.id}
              className="flex items-center gap-4 rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white p-4 shadow-[0_2px_12px_rgba(27,107,74,0.04)]"
            >
              {store.logo_url ? (
                <Image
                  src={store.logo_url}
                  alt=""
                  width={56}
                  height={56}
                  className="size-14 shrink-0 rounded-xl object-cover"
                />
              ) : (
                <span
                  aria-hidden
                  className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-[#0D3525] text-xl font-bold text-[#C9A445]"
                >
                  {store.name.trim()[0]?.toUpperCase()}
                </span>
              )}

              <div className="min-w-0 flex-1">
                <Link
                  href={`/store/${store.slug}`}
                  country={store.country.toLowerCase()}
                  className={cn(
                    font,
                    "block truncate text-base font-bold text-[#1A1A14] hover:text-[#1B6B4A]",
                  )}
                >
                  {store.name}
                </Link>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-[#8A8678]">
                  <MapPin className="size-3 text-[#C9A445]" aria-hidden />
                  {countryName(store.country)}
                </p>
                {!store.available && (
                  <span className="mt-2 inline-block rounded-full bg-[#F5F0E8] px-2 py-0.5 text-[11px] font-semibold text-[#8A8678]">
                    {t("unavailable")}
                  </span>
                )}
              </div>

              <UnfollowButton storeId={store.id} storeName={store.name} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
