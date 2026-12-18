import { BadgeCheck, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";

import type { ListingCard } from "@/types/search";

// Who sells it and where
export default function MetaRow({ listing }: { listing: ListingCard }) {
  const t = useTranslations("Listing");
  const { seller, city, distance_km: distance, badges } = listing;
  const individual = seller.type === "individual";
  // An individual is never a merchant, whatever badges the API sends
  const merchantBadge = badges.find((b) => b.key === "verified_merchant");
  let verified: string | null = null;
  if (individual) {
    if (seller.verified) verified = t("verifiedIndividual");
  } else {
    verified =
      merchantBadge?.label ?? (seller.verified ? t("verifiedMerchant") : null);
  }
  // Some individuals have no name: they still show as verified
  const showSeller = !!seller.name || (individual && !!verified);
  const place = [city?.name, distance != null && `${distance} ${t("km")}`]
    .filter(Boolean)
    .join(" · ");

  if (!showSeller && !place) return null;

  return (
    <div className="mt-auto pt-3">
      <div className="flex flex-col gap-1.5 border-t border-[rgba(27,107,74,0.07)] pt-3">
        {showSeller && (
          <div className="flex min-w-0 items-center gap-1.5 text-[11px]">
            <span className="truncate font-semibold text-foreground">
              {seller.name}
            </span>
            {verified && (
              <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#1B6B4A]">
                <BadgeCheck className="size-3" />
                <span className="sr-only sm:not-sr-only">{verified}</span>
              </span>
            )}
          </div>
        )}
        {place && (
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <MapPin className="size-3" />
            {place}
          </div>
        )}
      </div>
    </div>
  );
}
