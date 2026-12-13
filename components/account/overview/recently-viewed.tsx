import { getTranslations } from "next-intl/server";

import ListingCard from "@/components/reusable/listing-card";
import { getRecentlyViewed } from "@/lib/api/saved";

import OverviewPanel from "./panel";

// The last listings the user opened, in a scrolling row; hidden while there
// are none
export default async function RecentlyViewed() {
  const [t, listings] = await Promise.all([
    getTranslations("Account.overview.recentlyViewed"),
    getRecentlyViewed(),
  ]);
  if (listings.length === 0) return null;

  return (
    <OverviewPanel title={t("title")} linkLabel={t("all")} href="/browse">
      <ul className="-mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2">
        {listings.slice(0, 8).map((listing) => (
          <li key={listing.id} className="flex w-60 shrink-0 snap-start flex-col">
            <ListingCard listing={listing} />
          </li>
        ))}
      </ul>
    </OverviewPanel>
  );
}
