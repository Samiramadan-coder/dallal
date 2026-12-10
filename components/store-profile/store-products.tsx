"use client";

import { useTransition } from "react";
import { useQueryStates } from "nuqs";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { storeListingParams } from "@/lib/store-listing-params";
import ListingTile from "@/components/listing/listing-tile";
import Pagination from "@/components/reusable/pagination";
import type { Listing, PageMeta } from "@/types/listing";
import StoreProductFilters from "./store-product-filters";

function chipClass(active: boolean) {
  return cn(
    "shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors",
    active ? "bg-[#1B6B4A] text-white" : "bg-[#F5EFE0] text-foreground hover:bg-[#EDE4CF]",
  );
}

// The store's listings from the API, already filtered and sorted by the
// URL's params. Changing a filter renders the page again on the server; the
// list dims until the new one arrives
export default function StoreProducts({
  storeName,
  listings,
  meta,
  tabs,
  total,
}: {
  storeName: string;
  // One page of the matches
  listings: Listing[];
  meta: PageMeta;
  // The categories the store lists in, with their counts
  tabs: { key: string; name: string; count: number }[];
  // Every listing of the store, whatever the filters
  total: number;
}) {
  const t = useTranslations("StoreProfile.products");
  const [isPending, startTransition] = useTransition();
  const [{ category }, setParams] = useQueryStates(storeListingParams, {
    shallow: false,
    scroll: false,
    history: "push",
    startTransition,
  });

  if (total === 0) {
    return <p className="text-sm text-muted-foreground">{t("empty")}</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label={t("categories")} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {[{ key: "", name: t("all"), count: total }, ...tabs].map((tab) => {
          const active = category === tab.key;
          return (
            <button
              key={tab.key || "all"}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setParams({ category: tab.key || null, page: null })}
              className={chipClass(active)}
            >
              {tab.name}
              <span className="opacity-70"> ({tab.count})</span>
            </button>
          );
        })}
      </div>

      <StoreProductFilters storeName={storeName} startTransition={startTransition} />

      <p className="text-sm text-[#4A4840]" aria-live="polite">
        {t("items", { count: meta.total })}
      </p>

      {listings.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#e2d9c6] px-4 py-10 text-center text-sm text-muted-foreground">
          {t("noMatch")}
        </p>
      ) : (
        <ul
          aria-busy={isPending}
          className={cn(
            "grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
            isPending && "opacity-60",
          )}
        >
          {listings.map((listing) => (
            <li key={listing.id} className="flex">
              <ListingTile listing={listing} />
            </li>
          ))}
        </ul>
      )}

      <Pagination page={meta.current_page} lastPage={meta.last_page} />
    </div>
  );
}
