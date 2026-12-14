// What a store's owner and team manage: /v1/my/stores/* and
// /v1/my/store-invitations
import type { Money } from "./plans";
import type {
  OpeningHours,
  PolicyKey,
  StoreBranch,
  StorePage,
  StoreStatus,
  Translations,
} from "./store-page";

// Owner: everything. Manager: the store and the team list. Seller: listings
// and chats. Viewer: reads only
export const STORE_ROLES = ["owner", "manager", "seller", "viewer"] as const;
export type StoreRole = (typeof STORE_ROLES)[number];
// The roles an owner can give (there is one owner)
export const MEMBER_ROLES = ["manager", "seller", "viewer"] as const;
export type MemberRole = (typeof MEMBER_ROLES)[number];

// Who sees what in the dashboard (the API checks it too)
export const STORE_EDITORS = ["owner", "manager"] as const satisfies readonly StoreRole[];
// Can create and change the store's listings. Assumed: Apidog doesn't list
// the roles per endpoint
export const LISTING_EDITORS = ["owner", "manager", "seller"] as const satisfies readonly StoreRole[];
// Can send, change and withdraw offers on sell requests
export const OFFER_MAKERS = ["owner", "manager", "seller"] as const satisfies readonly StoreRole[];
export const OWNER_ONLY =["owner"] as const satisfies readonly StoreRole[];

export function hasRole(role: string | undefined, roles?: readonly StoreRole[]): boolean {
  return !roles || (roles as readonly string[]).includes(role ?? "");
}

// GET /v1/my/stores: the stores I own or belong to
export type MyStore = {
  id: number;
  name: string;
  slug: string;
  country: string;
  status: StoreStatus;
  // Kept a string: a value added on the API must not break the page
  role: StoreRole | (string & {});
  logo_url: string | null;
};

export type BranchReviewStatus =
  | "pending_review"
  | "approved"
  | "rejected"
  | (string & {});

// A branch as its owner sees it: with our team's review. The name comes in
// the request's language only
export type ManagedBranch = Omit<StoreBranch, "is_main"> & {
  is_main: boolean | null;
  status: BranchReviewStatus;
  // Why it was rejected; not sent right after adding
  reason?: string | null;
};

// GET /v1/my/stores/{id}/collections, and what saving one answers (the
// whole list)
export type ManagedCollection = {
  id: number;
  name: Translations;
  listing_ids: number[];
  sort: number;
};

// GET /v1/my/stores/{id}: the page plus everything editable, in both
// languages
export type StoreSettings = StorePage & {
  // Buys gold from individuals: only these stores get sell requests and
  // show under the map's "Buys gold" filter
  buys_gold?: boolean;
  // null until the owner writes one
  about_i18n: Translations | null;
  // [] when there are none (normalised to null by getMyStoreSettings)
  policies_i18n: Partial<Record<PolicyKey, Translations>> | null;
  // Same order as photos: the path removes one (remove_photos[])
  photo_paths: { kind: string; path: string }[];
  // Every branch, pending and rejected ones too
  all_branches: ManagedBranch[];
  vat_number: string | null;
  // YYYY-MM-DD
  licence_expires_at: string | null;
};

// PUT /v1/my/stores/{id}: send only what changes; null clears a field and
// policies: {} clears them all. Answers the StoreSettings. Files go by
// multipart POST to the same URL (logo, cover, photos[] + photo_kinds[],
// remove_photos[])
export type StoreUpdate = Partial<{
  name: Translations;
  // Lowercase letters, digits and dashes; unique in the country (422)
  slug: string;
  description: string | null;
  about: Translations | null;
  // 1800 onwards
  founded_year: number | null;
  // Plain texts, as typed (not per language)
  specialities: string[];
  brands: string[];
  policies: Partial<Record<PolicyKey, Translations>>;
  delivers_in_country: boolean;
  buys_gold: boolean;
}>;

// POST /v1/my/stores/{id}/branches (multipart for exterior_photo). In the
// store's country; pending_review until our team approves it. Address: 5+
// characters; hours as "HH:MM"
export type BranchInput = {
  name?: Translations;
  city_id: number;
  address: string;
  lat: number;
  lng: number;
  phone?: string;
  hours?: OpeningHours;
};

// The usual making charge per gram, in the store's currency. The most
// specific one (category + type + karat) prefills a new listing
export type MakingDefault = {
  id: number;
  category: string;
  type: string | null;
  karat: string | null;
  amount: Money;
};

// PUT …/making-defaults adds or updates by category + type + karat (the
// others stay; DELETE …/{id} removes one). Answers the whole list
export type MakingDefaultInput = {
  // A catalog category key (422 otherwise)
  category: string;
  type?: string;
  karat?: string;
  // Per gram, 0 or more
  amount: number;
};

// POST / PUT /v1/my/stores/{id}/collections (up to 3). Answers the list
export type CollectionInput = {
  name: Translations;
  listing_ids?: number[];
};

export type TeamMemberStatus = "invited" | "active" | (string & {});

// GET /v1/my/stores/{id}/team, and each of GET /v1/my/store-invitations
// (which adds the store)
export type TeamMember = {
  id: number;
  user: { id: number; name: string };
  role: StoreRole | (string & {});
  role_label: string;
  // Their identity in chats: "Sara · Al Majd Jewellery"
  display_name: string;
  status: TeamMemberStatus;
  invited_at: string;
  accepted_at: string | null;
};

export type StoreInvitation = TeamMember & {
  store: { id: number; name: string; country: string };
};

// POST /v1/my/stores/{id}/team (owner only): someone who already has an
// account (422 no_account)
export type InviteInput = (
  | { phone: string; email?: never }
  | { email: string; phone?: never }
) & { role: MemberRole };

// PUT /v1/my/stores/{id}/team/{member_id} (owner only)
export type MemberUpdate = Partial<{ role: MemberRole; display_name: string }>;
