"use client";

import dynamic from "next/dynamic";
import { SearchX } from "lucide-react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { StaggerItem } from "@/components/motion/stagger";
import ListingCard from "@/components/reusable/listing-card";
import Pagination from "@/components/reusable/pagination";
import { useBrowseFilters } from "@/providers/browse-filters";
import type { PageMeta } from "@/types/listing";
import type { MapBranches } from "@/types/map";

// Only downloaded when the map view is opened
const StoresMapView = dynamic(() => import("./stores-map-view"), {
  loading: () => <MapSkeleton />,
});

function MapSkeleton() {
  return <div className="h-130 animate-pulse rounded-2xl bg-[#F2EEE6]" />;
}

const cascade = { hidden: {}, shown: { transition: { staggerChildren: 0.06 } } };

function EmptyState() {
  const t = useTranslations("Browse");
  const { resetFilters } = useBrowseFilters();

  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-[rgba(27,107,74,0.2)] bg-white px-6 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-[rgba(27,107,74,0.08)] text-[#1B6B4A]">
        <SearchX className="size-6" />
      </span>
      <h3 className="mt-4 text-lg font-bold text-foreground">
        {t("empty.title")}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {t("empty.description")}
      </p>
      <button
        type="button"
        onClick={resetFilters}
        className="mt-5 rounded-lg bg-[#1B6B4A] px-4 py-2 text-sm font-semibold text-card-foreground"
      >
        {t("active.clearAll")}
      </button>
    </div>
  );
}

// Grid or list of the server's matches; the cards cascade in whenever a new
// set arrives
function Listings() {
  const { filters, results, resultsKey } = useBrowseFilters();
  const isList = filters.view === "list";

  if (!results.length) return <EmptyState />;

  return (
    <motion.ul
      key={resultsKey}
      variants={cascade}
      initial="hidden"
      animate="shown"
      className={
        isList
          ? "flex flex-col gap-4"
          : "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
      }
    >
      {results.map((listing) => (
        <StaggerItem key={listing.id} lift className="*:h-full">
          <ListingCard listing={listing} layout={isList ? "list" : "grid"} />
        </StaggerItem>
      ))}
    </motion.ul>
  );
}

export default function Results({
  meta,
  map,
}: {
  meta: PageMeta;
  // Pages with a map view only. No `branches` yet = still being fetched
  map?: { branches?: MapBranches | null; fromUser: boolean };
}) {
  const { filters, isPending } = useBrowseFilters();
  const isMap = !!map && filters.view === "map";

  return (
    <div
      aria-busy={isPending}
      className={cn(
        "transition-[opacity,filter] duration-200",
        isPending && "opacity-60 blur-[1px]",
      )}
    >
      {/* Crossfades between grid, list and map */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={filters.view}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {!isMap ? (
            <Listings />
          ) : map.branches === undefined ? (
            <MapSkeleton />
          ) : (
            <StoresMapView branches={map.branches} fromUser={map.fromUser} />
          )}
        </motion.div>
      </AnimatePresence>

      {!isMap && (
        <Pagination page={meta.current_page} lastPage={meta.last_page} />
      )}
    </div>
  );
}
