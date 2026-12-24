import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import { api } from "./client";
import { getCountryCode } from "./selected-country";

// The pages GET /v1/seo knows (any other answers 422)
export type SeoPage =
  | "home"
  | "search"
  | "market"
  | "prices"
  | "calculator"
  | "sell_gold"
  | "about"
  | "terms"
  | "privacy";

// Each field: the country's value, else every country's, else null, in the
// reader's language (falling back to the other)
export type Seo = {
  page: SeoPage;
  country: string;
  title: string | null;
  description: string | null;
  og_image_url: string | null;
};

// GET /v1/seo (DH-159): what the admin wrote for a page. Public, cached for
// five minutes. null when it fails: the page keeps its own wording
export const getSeo = cache(async (page: SeoPage): Promise<Seo | null> => {
  const country = (await getCountryCode()).toUpperCase();
  try {
    const res = await api.get<{ data: Seo }>("/v1/seo", {
      auth: false,
      next: { revalidate: 300, tags: ["seo"] },
      query: { page, country },
    });
    return res.data;
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[seo] failed to load the SEO of ${page}`, error);
    return null;
  }
});
