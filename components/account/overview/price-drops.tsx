import { TrendingDown } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import type { SavedListing } from "@/types/saved";

import OverviewPanel, { PanelEmpty } from "./panel";

// Saved listings that got cheaper since they were saved
export default async function LatestPriceDrops({
  drops,
}: {
  drops: SavedListing[];
}) {
  const t = await getTranslations("Account.overview.priceDrops");

  return (
    <OverviewPanel title={t("title")} linkLabel={t("all")} href="/account/saved">
      {drops.length === 0 ? (
        <PanelEmpty icon={TrendingDown} text={t("empty")} />
      ) : (
        <ul className="divide-y divide-[#efe8db]">
          {drops.slice(0, 4).map((listing) => (
            <li key={listing.id}>
              <Link
                href={`/listing/${listing.id}`}
                className="flex items-center justify-between gap-4 py-3 text-sm hover:text-[#1B6B4A]"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{listing.title}</span>
                  {listing.price_at_save && (
                    <span className="block text-xs text-muted-foreground">
                      {t("was", { price: listing.price_at_save.formatted })}
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-end">
                  <span className="block font-bold">{listing.price.formatted}</span>
                  <span className="block text-xs font-semibold text-[#1B6B4A]">
                    ▼ {Math.abs(listing.price_change?.percent ?? 0)}%
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </OverviewPanel>
  );
}
