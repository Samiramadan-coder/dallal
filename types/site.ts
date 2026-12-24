// GET /v1/site (DH-159)

// API block keys; a block the admin switched off is left out
export type SiteBlockKey =
  | "hero"
  | "prices"
  | "categories"
  | "featured"
  | "latest_near_you"
  | "verified_shops"
  | "individual_market"
  | "sell_gold";

export type SiteBlock = { key: SiteBlockKey; label: string };

// image_url may be a path on the API host ("/storage/banners/…")
export type SiteBanner = { id: number; image_url: string; link: string | null };

export type SiteFeaturedCategory = {
  key: string;
  name: string;
  icon: string;
  image_url: string | null;
};

export type SiteData = {
  country: string;
  blocks: SiteBlock[];
  banners: SiteBanner[];
  featured_categories: SiteFeaturedCategory[];
};
