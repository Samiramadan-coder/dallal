import { getTranslations } from "next-intl/server";
import { FileSpreadsheet, Plus } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { getActiveBoosts, getBoostContext } from "@/lib/api/boosts";
import { getMyListings } from "@/lib/api/listings";
import { getCurrentUser } from "@/lib/session";
import { getMyMarket } from "@/lib/api/market";
import LimitIndicator from "@/components/market/limit-indicator";
import AccountPageHeader from "@/components/account/page-header";
import Pagination from "@/components/reusable/pagination";
import { isListingStatus, type ListingMode } from "@/types/listing";
import BulkBar from "./bulk-bar";
import { BulkSelectionProvider } from "./bulk-selection";
import ListingCard from "./listing-card";
import ListingSearch from "./listing-search";

// Turn on once the API searches my listings (q)
const SEARCH = false;
import StatusTabs from "./status-tabs";

const secondaryButton =
  "inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-[#e2d9c6] bg-white px-5 text-sm font-semibold text-foreground hover:bg-[#f3ede1]";

const newButton =
  "inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#1B6B4A] px-5 text-sm font-semibold text-white hover:bg-[#155a3d]";

// /account/listings and /dashboard/listings: the seller's listings with a
// tab per status and a search. `status` is the URL's ?status= (anything
// else = all), `q` its ?q=
export default async function MyListings({
  mode,
  status: param,
  page: pageParam,
  q: qParam,
  basePath,
  newHref,
  canEdit,
  bulkHref,
  eyebrow,
}: {
  mode: ListingMode;
  status: string | string[] | undefined;
  page: string | string[] | undefined;
  q: string | string[] | undefined;
  basePath: string;
  // Where "New listing" goes
  newHref: string;
  // Store viewers only look
  canEdit: boolean;
  // Store owners and managers: the bulk tools page; also turns on row
  // selection with bulk actions
  bulkHref?: string;
  eyebrow?: string;
}) {
  const status = isListingStatus(param) ? param : null;
  const page = Number(pageParam) > 1 ? Math.floor(Number(pageParam)) : 1;
  const q = typeof qParam === "string" ? qParam.trim() : "";
  const [{ counts, data, meta }, t, market, user] = await Promise.all([
    getMyListings(mode, status ?? undefined, page, q || undefined),
    getTranslations("MyListings"),
    // Personal listings are market listings, with a limit
    mode === "personal" ? getMyMarket() : null,
    getCurrentUser(),
  ]);
  // Boosting changes the listing, so viewers only look
  const [boostContext, boosts] = canEdit
    ? await Promise.all([getBoostContext(mode, user?.store?.id ?? null), getActiveBoosts(mode)])
    : [null, []];
  const area = mode === "store" ? "store" : "personal";

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <AccountPageHeader eyebrow={eyebrow} title={t(`${area}.title`)} description={t(`${area}.description`)} />
        {canEdit && (
          <div className="flex shrink-0 flex-wrap gap-2">
            {bulkHref && (
              <Link href={bulkHref} className={secondaryButton}>
                <FileSpreadsheet className="size-4" aria-hidden />
                {t("bulk.upload")}
              </Link>
            )}
            <Link href={newHref} className={newButton}>
              <Plus className="size-4" aria-hidden />
              {t(`${area}.new`)}
            </Link>
          </div>
        )}
      </div>

      {market && <LimitIndicator limit={market.limit} className="mb-5" />}

      <StatusTabs basePath={basePath} current={status} counts={counts} q={q || undefined} />
      {/* GET /my/listings has no q yet: the box filtered nothing */}
      {SEARCH && <ListingSearch />}

      {data.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-16 text-center">
          <p className="text-sm text-muted-foreground">
            {q ? t("search.noMatch", { q }) : status ? t("emptyStatus") : t(`${area}.empty`)}
          </p>
          {!status && !q && canEdit && (
            <Link href={newHref} className={`${newButton} mt-5`}>
              <Plus className="size-4" aria-hidden />
              {t(`${area}.new`)}
            </Link>
          )}
        </div>
      ) : (
        <BulkSelectionProvider ids={data.map((listing) => listing.id)}>
          {bulkHref && <BulkBar />}
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {data.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                mode={mode}
                basePath={basePath}
                canEdit={canEdit}
                selectable={!!bulkHref}
                boostContext={boostContext}
                // Newest first, so the first is the latest
                activeBoost={boosts.find((boost) => boost.listing.id === listing.id)}
              />
            ))}
          </ul>
        </BulkSelectionProvider>
      )}

      <Pagination page={meta.current_page} lastPage={meta.last_page} />
    </div>
  );
}
