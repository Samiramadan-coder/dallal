export type T = (key: string) => string;

export type Country = {
  cities_count: number;
  code: string;
  currency: string;
  dial_code: string;
  flag: string;
  id: number;
  is_active: boolean;
  name: string;
  rounding_step: number;
  status: "live" | "coming_soon";
  status_label: string;
  vat_rate: number;
};

export type City = {
  id: number;
  name: string;
  lat: number;
  lng: number;
};

export type Phone = {
  id: number;
  phone: string;
  national_number: string;
  is_primary: boolean;
  is_verified: boolean;
  country: Country;
};

// A store the user owns (GET /v1/me `stores`) or works in as part of its
// team (`team_stores`, roles from GET /v1/my/stores). Plan fields are null
// for team stores: only the owner sees the plan
export type UserStore = {
  id: number;
  name: string;
  // e.g. "AE"
  country: string;
  status: string;
  logo_url: string | null;
  plan: string | null;
  plan_status: string | null;
  trial_ends_at: string | null;
};

// owner, manager, seller or viewer (kept a string: new roles mustn't break
// the app)
export type ActingStore = UserStore & { role: string };

// `data.user` of GET /v1/me
export type ApiUser = {
  id: number;
  name: string;
  // Optional at sign-up: a phone alone is enough
  email: string | null;
  account_level: string;
  account_level_label: string;
  status: "active" | "pending" | "inactive" | "suspended" | "banned";
  status_label: string;
  suspended_until: string | null;
  locale: string;
  avatar_url: string | null;
  // ISO date; optional until the API sends it
  created_at?: string | null;
  // Country codes ("SA"), not objects. primary_country is the user's own
  // country: their listings are posted there
  primary_country: string | null;
  browse_country: string | null;
  city_id: number | null;
  // In the request's language (DH-123)
  city?: { id: number; name: string } | null;
  phone_verified_at: string | null;
  phones: Phone[];
};

// GET /v1/me
export type MeResponse = {
  user: ApiUser;
  account_level: string;
  kyc_status: string | null;
  stores: UserStore[];
  // Stores the user joined as a team member. Shape not confirmed yet (empty
  // for every account so far)
  team_stores: Pick<UserStore, "id" | "name" | "logo_url">[];
  // "personal", or "store:{id}" while the X-Acting-As header is sent
  acting_as: string;
  active_mode: "personal" | "store";
  unread_counts: { messages: number; notifications: number };
};

// The signed-in user as the app uses it (see getCurrentUser)
export type User = ApiUser & {
  // The store the dashboard manages: the one picked (store-mode cookie),
  // else the first; null = no store
  store: ActingStore | null;
  // Every store the user can act as: owned ones first, then team stores
  stores: ActingStore[];
  // The store the user owns (plans and billing); null for team members
  ownedStore: UserStore | null;
  unread_counts: MeResponse["unread_counts"];
  // The active store's unread messages (from the chat list); null without a
  // store or when it couldn't be loaded. Its notifications count comes with
  // the bell's list
  store_unread_counts: { messages: number; notifications?: number } | null;
  // null = never submitted
  kyc_status: MeResponse["kyc_status"];
  // The mode the API remembers; the header falls back to it when this
  // browser hasn't picked one yet
  active_mode: MeResponse["active_mode"];
};
