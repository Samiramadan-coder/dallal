import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { BadgeCheck, MapPin, Store } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { mediaUrl } from "@/lib/listing-media";
import type { Listing } from "@/types/listing";

// Who sells it: a verified store (with a link to its page) or a verified
// individual, and where the item is
export default async function SellerCard({ listing }: { listing: Listing }) {
  const t = await getTranslations("ListingPage.seller");
  const { seller } = listing;
  const isStore = seller.type === "store";
  const logo = mediaUrl(seller.logo_url);

  return (
    <div className="rounded-2xl border border-[#efe8db] bg-white p-5">
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{t("title")}</p>
      <div className="mt-3 flex items-center gap-3">
        <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E9F3EC] text-[#1B6B4A]">
          {logo ? (
            <Image src={logo} alt="" fill sizes="48px" className="object-cover" />
          ) : (
            <Store className="size-5" aria-hidden />
          )}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold text-foreground">{seller.name}</p>
          <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B6B4A]">
            <BadgeCheck className="size-3.5" aria-hidden />
            {isStore ? t("verifiedMerchant") : t("verifiedIndividual")}
          </p>
        </div>
      </div>

      {listing.city && (
        <p className="mt-3 inline-flex items-center gap-1 text-sm text-[#4A4840]">
          <MapPin className="size-4" aria-hidden />
          {listing.city.name}
        </p>
      )}

      {isStore && seller.slug && (
        <Link
          href={`/store/${seller.slug}`}
          className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-xl border border-[#d5e2dc] text-sm font-bold text-[#1A1A14] hover:bg-[#f4f8f6]"
        >
          {t("visitStore")}
        </Link>
      )}
      {!isStore && <p className="mt-4 text-xs text-muted-foreground">{t("meetSafely")}</p>}
    </div>
  );
}
