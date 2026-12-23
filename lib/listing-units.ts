// Listings with several pieces (DH-164): buyers can each reserve while
// pieces are left. One piece stays as before. Usable on the server and in
// the browser

import type { Listing } from "@/types/listing";

// Pieces a buyer can still ask for
export function availableUnits(listing: Pick<Listing, "available_quantity" | "quantity_available">): number {
  return listing.available_quantity ?? listing.quantity_available ?? 1;
}

// "3 of 5 available": the total is the seller's quantity when sent (their
// own view), else what's left plus what's reserved. null for one piece
export function unitCounts(
  listing: Pick<Listing, "available_quantity" | "quantity_available" | "reserved_quantity" | "quantity" | "sold_quantity">,
): { available: number; total: number } | null {
  const available = availableUnits(listing);
  const total = listing.quantity
    ? listing.quantity - (listing.sold_quantity ?? 0)
    : available + (listing.reserved_quantity ?? 0);
  return total > 1 ? { available, total } : null;
}
