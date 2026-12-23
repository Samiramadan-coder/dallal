import Image from "@/components/reusable/app-image";
import { getLocale, getTranslations } from "next-intl/server";
import { BadgeCheck, CalendarDays, Check, Clock, Handshake, Star, Truck } from "lucide-react";

import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { headingFont } from "@/constants/marketplace";
import type { ListingStore } from "@/lib/listing-page";
import { mediaUrl } from "@/lib/listing-media";
import ReportButton from "@/components/report/report-button";
import { StoreFollowProvider } from "@/components/store-profile/store-follow";
import type { Listing } from "@/types/listing";

import FollowButton from "./follow-button";
import SellerMap from "./seller-map";

// Who sells it: a store with its rating, record and nearest branch, or an
// individual. A figure the API can't measure yet is left out
export default async function SellerCard({
  listing,
  store: sellerStore,
  showBranch,
}: {
  listing: Listing;
  // null for individuals
  store: ListingStore | null;
  // false when the store can't be visited
  showBranch: boolean;
}) {
  const [t, locale] = await Promise.all([getTranslations("ListingPage.seller"), getLocale()]);
  const { seller, seller_card: card, branch } = listing;
  const isStore = seller.type === "store";
  const name = seller.name ?? t("individual");
  const logo = mediaUrl(seller.logo_url);
  const store = sellerStore?.store ?? null;
  const decimal = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const minutes = store?.trust.response_time_avg_minutes;
  const kept = store?.trust.offer_commitment_rate;
  const listings = sellerStore?.activeCount ?? card?.listings_count;
  const city = card?.city ?? listing.city;
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const verifiedLabel =
    card?.verified_label ?? (isStore ? t("verifiedMerchant") : t("verifiedIndividual"));
  const joined = !isStore && card?.joined_at ? new Date(card.joined_at) : null;

  const facts = [
    joined && {
      icon: CalendarDays,
      text: t("memberSince", {
        date: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(joined),
      }),
    },
    minutes != null && { icon: Clock, text: t("replies", { minutes: Math.round(minutes) }) },
    kept != null && { icon: Handshake, text: t("offersKept", { percent: Math.round(kept) }) },
    listings ? { icon: Check, text: t("activeListings", { count: listings }) } : null,
    store?.delivers_in_country && { icon: Truck, text: t("delivers") },
  ].filter((fact) => !!fact);

  const header = (
    <>
      <span className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#E6CF8C] bg-[#0F4A31] font-bold text-[#E6CF8C]">
        {logo ? <Image src={logo} alt="" fill sizes="56px" className="object-cover" /> : <span aria-hidden>{initials}</span>}
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn(headingFont(locale), "flex items-center gap-1.5 text-lg font-bold leading-tight")}>
          {isStore && seller.slug ? (
            <Link href={`/store/${seller.slug}`} className="line-clamp-2 min-w-0 wrap-anywhere hover:underline">
              {name}
            </Link>
          ) : (
            <span className="line-clamp-2 min-w-0 wrap-anywhere">{name}</span>
          )}
          {isStore && card?.verified && (
            <BadgeCheck className="size-4.5 shrink-0 text-[#1B6B4A]" role="img" aria-label={verifiedLabel} />
          )}
        </p>
        {store?.reviews.average != null && (
          <p className="mt-0.5 flex items-center gap-1 text-sm">
            <Star className="size-3.5 fill-[#C9A445] text-[#C9A445]" aria-hidden />
            <span className="font-semibold">{decimal.format(store.reviews.average)}</span>
            <span className="text-[#8A8678]">({t("reviews", { count: store.reviews.count })})</span>
          </p>
        )}
        {!isStore && card?.verified && (
          <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#E4F2E9] px-2 py-0.5 text-[11px] font-bold text-[#17653F]">
            <BadgeCheck className="size-3" aria-hidden />
            {verifiedLabel}
          </p>
        )}
        {!isStore && city && <p className="mt-0.5 text-sm text-[#8A8678]">{city.name}</p>}
      </div>
    </>
  );

  return (
    <section className="rounded-2xl border border-[#E8E1D0] bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#8A8678]">{t("title")}</h2>
      {isStore && sellerStore && seller.slug ? (
        <StoreFollowProvider
          storeId={seller.id}
          slug={seller.slug}
          initialFollowing={sellerStore.following}
          initialFollowers={card?.followers_count ?? store?.trust.followers_count ?? 0}
        >
          <div className="flex items-center gap-3">
            {header}
            <FollowButton storeSlug={seller.slug} />
          </div>
        </StoreFollowProvider>
      ) : (
        <div className="flex items-center gap-3">{header}</div>
      )}

      {facts.length > 0 && (
        <ul className="mt-4 flex flex-col gap-2 border-t border-[#EFE9D8] pt-4 text-sm text-[#4A4840]">
          {facts.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2">
              <Icon className="size-4 shrink-0 text-[#1B6B4A]" aria-hidden />
              {text}
            </li>
          ))}
        </ul>
      )}

      {isStore && showBranch && branch && (
        <SellerMap
          name={seller.name ?? name}
          branch={branch}
          openNow={store?.branches.find((b) => b.id === branch.id)?.open_now ?? null}
        />
      )}
      {!isStore && (
        <div className="mt-4 flex flex-col gap-2 border-t border-[#EFE9D8] pt-4 text-xs text-[#8A8678]">
          <p>{t("meetSafely")}</p>
          {/* A person, not a store: their id is the user's (assumed, see Report) */}
          <ReportButton targetType="user" targetId={seller.id} label={t("report")} className="w-fit" />
        </div>
      )}
    </section>
  );
}
