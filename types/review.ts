// A store's reviews: GET /v1/stores/{id}/reviews (public). The reviews come
// from deals the buyer confirmed; the store replies once
import type { PageMeta } from "./listing";
import type { StoreReviewsSummary } from "./store-page";

export const REVIEW_SORTS = ["newest", "highest", "lowest"] as const;
export type ReviewSort = (typeof REVIEW_SORTS)[number];

// Reviews per star, "5" … "1"
export type StarCounts = Record<"1" | "2" | "3" | "4" | "5", number>;

export type ReviewsSummary = StoreReviewsSummary & { stars: StarCounts };

export type ReviewAxes = { accuracy: number; response: number; fair_price: number };

export type Review = {
  id: number;
  deal_id: number;
  // Where the deal came from. Kept a string: a new kind must not break the page
  kind: "listing" | "sell_request" | (string & {});
  // Already shortened by the API ("Fatima K.")
  reviewer: { name: string };
  // The average of the three axes, 1–5
  rating: number;
  axes: ReviewAxes;
  text: string | null;
  // null until the store replies
  reply: { text: string; at: string } | null;
  created_at: string;
};

export type ReviewList = {
  summary: ReviewsSummary;
  data: Review[];
  meta: PageMeta & { per_page: number };
};
