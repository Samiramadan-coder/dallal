import { getTranslations } from "next-intl/server";
import { Info } from "lucide-react";

import { AML_THRESHOLD_AED } from "@/constants/listing";
import type { Listing } from "@/types/listing";

// A merchant's high-value sale in the UAE: the buyer will be asked for ID
export default async function AmlNotice({ listing }: { listing: Listing }) {
  const applies =
    listing.country === "AE" &&
    listing.seller.type === "store" &&
    listing.price.currency === "AED" &&
    listing.price.amount >= AML_THRESHOLD_AED;
  if (!applies) return null;

  const t = await getTranslations("ListingPage.aml");

  return (
    <aside className="flex gap-3 rounded-2xl border border-[#E6CF8C] bg-[#FBF3DA] p-4 text-sm text-[#6B5210]">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>{t("notice")}</p>
    </aside>
  );
}
