"use server";

import { getMyListings } from "@/lib/api/listings";
import { mediaUrl } from "@/lib/listing-media";
import { requireStore } from "@/lib/store-session";
import { STORE_EDITORS } from "@/types/my-store";
import type { PageMeta } from "@/types/listing";

// A listing as the collection picker shows it
export type PieceOption = {
  id: number;
  title: string;
  thumb: string | null;
  price: string;
};

export type PiecePage = { data: PieceOption[]; meta: PageMeta };

// The store's active listings, searched and paged, to pick a collection's
// pieces. The store comes from the session; only editors manage collections
export async function searchCollectionPieces(q: string, page: number): Promise<PiecePage> {
  await requireStore(STORE_EDITORS);
  const safePage = Number.isInteger(page) && page > 0 ? page : 1;
  const { data, meta } = await getMyListings("store", "active", safePage, q.slice(0, 100));
  return {
    data: data.map((l) => ({
      id: l.id,
      title: l.title,
      thumb: mediaUrl(l.media[0]?.thumb_url ?? l.media[0]?.url),
      price: l.price.formatted,
    })),
    meta,
  };
}
