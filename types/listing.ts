// The Listings API (/v1/listings, /v1/my/listings, /v1/stores/{id}/listings).
// Labels come back translated for the request's Accept-Language

import type { Money } from "./plans";
import type { ListingCard, ListingCardBadge } from "./search";

// Who a listing request is made as: the managed store (merchant categories)
// or the user in the individual market (see lib/listing-mode)
export type ListingMode = "personal" | "store";

export const LISTING_STATUSES = [
  "draft",
  "under_review",
  "rejected",
  "active",
  "reserved",
  "paused",
  "expired",
  "sold",
] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

export function isListingStatus(value: unknown): value is ListingStatus {
  return (LISTING_STATUSES as readonly unknown[]).includes(value);
}

// Why publishing sent the listing to our team instead of going live
export type ReviewReasonCode =
  | "new_store"
  | "first_listing"
  | "banned_word"
  | "antique"
  | "category_rule"
  | "below_fair_price"
  | (string & {});

// Apidog shows bare codes; the live API may send an object with the code
// and a translated label. Read with reasonParts (lib/listing-status)
export type ReviewReason =
  | ReviewReasonCode
  | { code?: string | null; key?: string | null; label?: string | null; message?: string | null };

// "live" follows the metal price; the others compare a fixed gold price
// with fair_price
export type ListingBadge = "live" | "below_market" | "fair" | "above_market" | (string & {});

export type PriceBreakdown = {
  // Gold / bullion listings
  gold_value?: Money;
  making?: Money;
  stones?: Money;
  // Live silverware: weight × silver price
  metal_value?: Money;
  // Bullion: the store's premium over the metal value
  premium?: Money;
  vat?: Money;
  total: Money;
  updated_at: string;
};

export type ListingMedia = {
  id: number;
  kind: "photo" | "video";
  // May be a path on the API host ("/storage/…"): see mediaUrl
  url: string;
  thumb_url: string | null;
};

export type ListingSeller = {
  type: "store" | "individual" | (string & {});
  id: number;
  // null for some individuals
  name: string | null;
  // Stores only
  slug: string | null;
  logo_url: string | null;
  // false: the store is paused or suspended. Not sent: the API answers 404
  // store_unavailable for those (UnavailableListing)
  available?: boolean;
};

// GET /v1/listings/{id} of a paused or suspended store (DH-150): a 404 with
// the store and other stores' listings, and nothing about the listing
export type UnavailableListing = {
  code: "store_unavailable";
  store: { id: number; name: string; slug: string };
  // Whole listings, not search cards
  similar_listings?: Listing[];
};

// The seller's trust details on a buyer's listing page
export type SellerDetails = ListingSeller & {
  verified: boolean;
  joined_at: string;
  // Individuals only
  verified_label?: string | null;
  listings_count?: number;
  // Stores only
  city?: { id: number; name: string } | null;
  followers_count?: number;
  sold_count?: number;
};

// The store's approved branch nearest to the visitor
export type ListingBranch = {
  id: number;
  // null for the main shop
  name: string | null;
  address: string;
  city: string;
  lat: number;
  lng: number;
  // Only when the request sent a location
  distance_km: number | null;
};

// A weight or other measured value, as sent and as stored
export type UnitValue = { value: number; unit: string };

// Values keyed by the catalog's field keys (common_fields + the category's)
export type ListingAttributes = Record<string, unknown>;

export type Listing = {
  id: number;
  title: string;
  description: string;
  category: string;
  category_name: string;
  type: string | null;
  attributes: ListingAttributes;
  pricing_mode: "live" | "fixed";
  // Public listings always have one. The seller's own draft can come back
  // null (live, no weight yet): guard it on the seller's pages
  price: Money;
  price_breakdown: PriceBreakdown | null;
  price_updated_at: string | null;
  badge: ListingBadge | null;
  badge_label: string | null;
  fair_price: string | null;
  karat: string | null;
  weight_g: number | null;
  country: string;
  city: { id: number; name: string } | null;
  status: ListingStatus;
  status_label: string;
  quantity_available: number;
  // Pieces left, and held by reservations (DH-164). Several buyers can
  // reserve at once while pieces are left
  available_quantity?: number;
  reserved_quantity?: number;
  // The first photo is the cover
  media: ListingMedia[];
  seller: ListingSeller;
  counts: { views: number; saves: number; offers: number };
  published_at: string | null;

  // Buyers' page only (GET /listings/{id})
  category_badge?: string | null;
  material_status?: string | null;
  material_status_label?: string | null;
  // The seller's view: a lab certificate is uploaded (prayer beads)
  has_material_certificate?: boolean;
  // Not sent yet; when it is, it replaces the badges worked out here
  badges?: ListingCardBadge[];
  seller_card?: SellerDetails;
  branch?: ListingBranch | null;
  similar?: ListingCard[];
  safety_tips?: string[];
  // Set when the listing is in another country than the browse one (DH-67):
  // a label such as "في السعودية", its price, and about what it comes to in
  // the browse currency (by the 24K gold prices)
  abroad?: {
    country: string;
    label: string;
    price: Money;
    approx_price: Money | null;
  } | null;

  // The seller's view only (GET /listings/{id} hides them from buyers)
  store_id?: number | null;
  fixed_price?: Money | null;
  min_price?: Money | null;
  making?: { type: string; value: number } | null;
  quantity?: number;
  sold_quantity?: number;
  review_reasons?: ReviewReason[];
  // Text, or an object like a review reason
  reject_reason?: ReviewReason | null;
  paused_reason?: string | null;
  paused_reason_label?: string | null;
  reserved_until?: string | null;
  // Unless renewed; a reminder comes 7 days before
  expires_at?: string | null;
};

// POST /listings. Attribute errors come back as "attributes.<key>"
export type ListingDraftInput = {
  category: string;
  type?: string | null;
  attributes: ListingAttributes;
  // Sent for a store's live silverware; the category's own mode otherwise
  pricing_mode?: "live" | "fixed";
  // Fixed-price listings
  price?: number | null;
  min_price?: number | null;
};

// PUT /listings/{id}: the draft body without the category
export type ListingUpdate = Omit<Partial<ListingDraftInput>, "category">;

// The pages of a long list (?page=, from 1)
export type PageMeta = { current_page: number; last_page: number; total: number };

// GET /my/listings
export type MyListings = {
  counts: Record<ListingStatus, number>;
  data: Listing[];
  meta: PageMeta;
};

// GET /stores/{id}/listings
export const STORE_LISTING_SORTS = ["newest", "price_asc", "price_desc"] as const;
export type StoreListingSort = (typeof STORE_LISTING_SORTS)[number];

export type StoreListingsQuery = {
  category?: string;
  q?: string;
  karat?: string;
  min_price?: number;
  max_price?: number;
  min_weight?: number;
  max_weight?: number;
  sort?: StoreListingSort;
  page?: number;
};

export type StoreListings = {
  // One tab per category, with its count
  tabs: { category: string; count: number }[];
  data: Listing[];
  meta: PageMeta;
};

// Bulk upload (DH-62): validating → previewed → processing → done | failed
export type BulkUploadStatus = "validating" | "previewed" | "processing" | "done" | "failed";

export type BulkUploadRowError = {
  // The sheet's row number
  row: number;
  sku: string | null;
  // "attributes.<key>" → messages
  errors: Record<string, string[]>;
};

export type BulkUpload = {
  id: number;
  category: string;
  status: BulkUploadStatus;
  publish: boolean;
  total_rows: number;
  valid_rows: number;
  errors: BulkUploadRowError[];
  // When done: created listing ids and failed rows with reasons. Shape not
  // confirmed yet (Apidog only describes it)
  report: {
    created: number[];
    failed: { row: number; sku: string | null; reason: string }[];
  } | null;
  failure: string | null;
  created_at: string;
};

export const BULK_ACTIONS = [
  "making",
  "price",
  "price_percent",
  "pause",
  "resume",
  "delete",
] as const;
export type BulkAction = (typeof BULK_ACTIONS)[number];

// value: making per gram (live gold), price or price_percent (fixed prices)
export type BulkActionInput = { ids: number[]; action: BulkAction; value?: number };

export type BulkActionResult = {
  done: number[];
  // id → reason
  skipped: Record<string, string>;
};

// Shown once: creating a new one revokes the old
export type ListingsApiToken = { token: string; store_id: number; scope: "listings" };
