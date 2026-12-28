import "server-only";

import { cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";

import { routing } from "@/i18n/routing";
import { getAuthToken } from "@/lib/api/auth-token";
import { getListing, getStoreListings } from "@/lib/api/listings";
import { getLocation } from "@/lib/api/location";
import { getStoreById, isFollowingStore } from "@/lib/api/stores";
import { localizePath } from "@/lib/auth-routes";
import { COUNTRY_COOKIE, isCountrySegment } from "@/lib/country";
import type { Listing, UnavailableListing } from "@/types/listing";

const DESCRIPTION_LENGTH = 160;
const MORE_FROM_STORE = 4;

// The page's listing, from the URL's id. Signed in, it's read with the token,
// which also records the view
export async function loadListing(id: string): Promise<Listing | UnavailableListing | null> {
  const listingId = Number(id);
  if (!Number.isInteger(listingId) || listingId <= 0) return null;
  const [location, token, jar] = await Promise.all([getLocation(), getAuthToken(), cookies()]);
  // The country the visitor browses (their own choice), not the URL's: the
  // URL follows the listing's country, and the API then says it's abroad
  const browse = jar.get(COUNTRY_COOKIE)?.value;
  const country = isCountrySegment(browse) ? browse!.toUpperCase() : undefined;
  return getListing(listingId, location?.lat, location?.lng, Boolean(token), country);
}

// Its store is paused or suspended: only the store and other listings are known
export function isUnavailable(listing: Listing | UnavailableListing): listing is UnavailableListing {
  return "code" in listing;
}

// A listing lives in one country: a version per language, not per country
export function listingAlternates(listing: Listing, locale: string) {
  const path = `/listing/${listing.id}`;
  const country = listing.country.toLowerCase();
  const languages: Record<string, string> = {
    "x-default": localizePath(path, routing.defaultLocale, country),
  };
  for (const l of routing.locales) {
    languages[`${l}-${listing.country.toUpperCase()}`] = localizePath(path, l, country);
  }
  return { canonical: localizePath(path, locale as (typeof routing.locales)[number], country), languages };
}

export function listingSummary(listing: Listing): string {
  const text = listing.description.replace(/\s+/g, " ").trim();
  return text.length > DESCRIPTION_LENGTH ? `${text.slice(0, DESCRIPTION_LENGTH - 1)}…` : text;
}

async function storePage(storeId: number) {
  try {
    return await getStoreById(storeId);
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[listing] failed to load store ${storeId}`, error);
    return null;
  }
}

// What the page shows about a store seller beyond the listing itself: its
// rating and branches, whether the visitor follows it, and its other
// listings. null for individuals
export async function loadListingStore(listing: Listing) {
  const { seller } = listing;
  if (seller.type !== "store") return null;

  const [store, following, listings] = await Promise.all([
    storePage(seller.id),
    isFollowingStore(seller.id),
    getStoreListings(seller.id),
  ]);
  return {
    store,
    following,
    more: listings.data.filter((item) => item.id !== listing.id).slice(0, MORE_FROM_STORE),
    activeCount: listings.tabs.reduce((sum, tab) => sum + tab.count, 0) || listings.meta.total,
  };
}

export type ListingStore = NonNullable<Awaited<ReturnType<typeof loadListingStore>>>;
