import { Heart } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import Pagination from "@/components/reusable/pagination";
import AccountLoadError from "@/components/account/load-error";
import type { SavedPage } from "@/types/saved";

import SavedCard from "./saved-card";

export default async function SavedListings({ saved }: { saved: SavedPage | null }) {
  const t = await getTranslations("Account.pages.saved");

  return (
    <section aria-labelledby="saved-listings-title">
      <h2 id="saved-listings-title" className="sr-only">
        {t("listings")}
      </h2>

      {!saved ? (
        <AccountLoadError message={t("loadError")} />
      ) : saved.data.length === 0 && saved.meta.total === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-[rgba(27,107,74,0.2)] bg-white px-6 py-14 text-center">
          <Heart className="size-8 text-[#C9A445]" aria-hidden />
          <p className="mt-3 text-sm text-[#8A8678]">{t("empty")}</p>
          <Link
            href="/browse"
            className="mt-4 rounded-xl bg-[#071E14] px-5 py-2 text-sm font-bold text-[#C9A445] transition-colors hover:bg-[#0D3525]"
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
