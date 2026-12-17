import type { ListingOffer } from "@/types/listing-offer";

// Counter offers each side can send on one offer
export const MAX_COUNTERS = 3;

// Whole hours and minutes left to answer; null when nothing is waiting
export function offerTimeLeft(offer: ListingOffer): { hours: number; minutes: number } | null {
  if (offer.status !== "pending" || !offer.expires_at) return null;
  const minutes = Math.floor((new Date(offer.expires_at).getTime() - Date.now()) / 60_000);
  return minutes >= 0 ? { hours: Math.floor(minutes / 60), minutes: minutes % 60 } : null;
}
