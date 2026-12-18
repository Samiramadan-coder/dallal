import { getLocale, getTranslations } from "next-intl/server";

import { redirect } from "@/i18n/server-navigation";
import { getBoostPrices } from "@/lib/api/boosts";
import { getMySubscription } from "@/lib/api/billing";
import { getMyListing } from "@/lib/api/listings";
import { boostEndsAt, listingsHref } from "@/lib/boost";
import { requireStore } from "@/lib/store-session";
import { LISTING_EDITORS } from "@/types/my-store";
import { isBoostType } from "@/types/boost";
import type { ListingMode } from "@/types/listing";
import Shell from "@/components/checkout/shell";
import BoostCheckoutForm from "./boost-checkout-form";

const one = (value: string | string[] | undefined) => (typeof value === "string" ? value : "");

// /checkout?item=boost&listing=12&type=featured&mode=store: pay for one
// boost of an active listing. A wrong link goes back to the listings
export default async function BoostCheckout({
  query,
}: {
  query: Record<string, string | string[] | undefined>;
}) {
  const mode: ListingMode = one(query.mode) === "personal" ? "personal" : "store";
  const type = one(query.type);
  const listingId = Number(one(query.listing));
  const locale = await getLocale();
  const back = () => redirect({ href: listingsHref(mode), locale });

  // A store's editors; the individual market needs no store
  const user = mode === "store" ? await requireStore(LISTING_EDITORS) : null;
  if (!isBoostType(type) || !Number.isInteger(listingId) || listingId <= 0) return back();

  const [t, prices, listing, sub] = await Promise.all([
    getTranslations("Boost.checkout"),
    getBoostPrices(),
    getMyListing(mode, listingId),
    user ? getMySubscription(user.store.id) : null,
  ]);
  const boost = prices?.boosts.find((item) => item.type === type);
  if (!prices || !boost || !listing || listing.status !== "active") return back();

  return (
    <Shell title={t("title")} eyebrow={user?.store.name} note={t("secure")} wide>
      <BoostCheckoutForm
        mode={mode}
        listing={{ id: listing.id, title: listing.title }}
        boost={boost}
        vatRate={prices.vat_rate}
        includesVat={prices.prices_include_vat}
        freeLeft={sub?.credits.featured ?? 0}
        endsAt={boostEndsAt(boost.duration_days)}
      />
    </Shell>
  );
}
