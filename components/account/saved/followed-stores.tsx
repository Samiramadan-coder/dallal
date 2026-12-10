import Image from "next/image";
import { Store } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { getCountries } from "@/lib/api/global";
import type { FollowedStore } from "@/types/store-page";

import UnfollowButton from "./unfollow-button";

// The stores the user follows (GET /v1/my/followed-stores). Each links to
// its page in its own country, which can differ from the one browsed
export default async function FollowedStores({ stores }: { stores: FollowedStore[] }) {
  const [t, countries] = await Promise.all([
    getTranslations("Account.pages.saved.following"),
    getCountries(),
  ]);
  const countryName = (code: string) =>
    countries.find((c) => c.code.toUpperCase() === code.toUpperCase())?.name ?? code;

  return (
    <section aria-labelledby="following-title">
      <h2 id="following-title" className="text-lg font-bold text-foreground">
        {t("title")}
        <span className="ms-2 text-sm font-normal text-muted-foreground">
          {t("count", { count: stores.length })}
        </span>
      </h2>

      {stores.length === 0 ? (
        <div className="mt-3 flex flex-col items-center rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center">
          <Store className="size-8 text-[#C9A24D]" aria-hidden />
          <p className="mt-3 text-sm text-muted-foreground">{t("empty")}</p>
          <Link
            href="/nearby-stores"
            className="mt-4 rounded-lg bg-[#1B6B4A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#165a3e]"
          >
            {t("browse")}
          </Link>
        </div>
      ) : (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {stores.map((store) => (
            <li
              key={store.id}
              className="flex items-center gap-3 rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white p-3.5"
            >
              <Link
                href={`/store/${store.slug}`}
                country={store.country.toLowerCase()}
                className="flex min-w-0 flex-1 items-center gap-3"
              >
                {store.logo_url ? (
                  <Image
                    src={store.logo_url}
                    alt=""
                    width={48}
                    height={48}
                    className="size-12 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span
                    aria-hidden
                    className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#0D3525] text-lg font-bold text-[#C9A445]"
                  >
                    {store.name.trim()[0]?.toUpperCase()}
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-foreground">
                    {store.name}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {countryName(store.country)}
                    {!store.available && (
                      <span className="ms-2 rounded-full bg-black/5 px-2 py-0.5 text-[11px]">
                        {t("unavailable")}
                      </span>
                    )}
                  </span>
                </span>
              </Link>
              <UnfollowButton storeId={store.id} storeName={store.name} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
