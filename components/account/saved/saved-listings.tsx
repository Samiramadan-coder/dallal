import { Heart } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import Pagination from "@/components/reusable/pagination";
import AccountLoadError from "@/components/account/load-error";
import { getSavedListings } from "@/lib/api/saved";

import SavedCard from "./saved-card";

export default async function SavedListings({ page }: { page: number }) {
  const [t, saved] = await Promise.all([
    getTranslations("Account.pages.saved"),
    getSavedListings(page),
  ]);

  return (
    <section aria-labelledby="saved-listings-title">
      <h2 id="saved-listings-title" className="mb-3 text-lg font-bold text-foreground">
        {t("listings")}
      </h2>

      {!saved ? (
        <AccountLoadError message={t("loadError")} />
      ) : saved.data.length === 0 && saved.meta.total === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center">
          <Heart className="size-8 text-[#C9A24D]" aria-hidden />
          <p className="mt-3 text-sm text-muted-foreground">{t("empty")}</p>
          <Link
            href="/browse"
            className="mt-4 rounded-lg bg-[#1B6B4A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#165a3e]"
          >
            {t("browse")}
          </Link>
        </div>
      ) : (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {saved.data.map((listing) => (
              <SavedCard key={listing.id} listing={listing} />
            ))}
          </ul>
          <Pagination page={saved.meta.current_page} lastPage={saved.meta.last_page} />
        </>
      )}
    </section>
  );
}
