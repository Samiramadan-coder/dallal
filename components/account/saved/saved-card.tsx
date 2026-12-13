"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import ListingCard from "@/components/reusable/listing-card";
import { cn } from "@/lib/utils";
import type { SavedListing } from "@/types/saved";

// A saved listing, with how its price moved since it was saved
export default function SavedCard({ listing }: { listing: SavedListing }) {
  const t = useTranslations("Account.pages.saved");
  const router = useRouter();
  const change = listing.price_change;
  const moved = change && change.direction !== "same" ? change : null;

  return (
    <li className="flex flex-col gap-2">
      <ListingCard
        listing={listing}
        saved
        // Removed from the list: load it again without it
        onSavedChange={() => router.refresh()}
        unavailableLabel={listing.available ? undefined : t("unavailable")}
      />
      {moved && (
        <p
          className={cn(
            "self-start rounded-full px-3 py-1 text-xs font-semibold",
            moved.direction === "down"
              ? "bg-[rgba(27,107,74,0.1)] text-[#1B6B4A]"
              : "bg-[#B3261E]/10 text-[#B3261E]",
          )}
        >
          {t(moved.direction === "down" ? "priceDown" : "priceUp", {
            percent: Math.abs(moved.percent),
          })}
        </p>
      )}
    </li>
  );
}
