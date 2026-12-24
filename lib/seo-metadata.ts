import "server-only";

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getSeo, type SeoPage } from "@/lib/api/seo";
import { getSelectedCountry } from "@/lib/api/selected-country";
import { mediaUrl } from "@/lib/listing-media";

// A page's title, description and share image: what the admin wrote for it
// (GET /v1/seo), else `fallback`. The title template (root layout) adds the
// site's name
export async function withSeo(
  page: SeoPage,
  fallback: { title: string; description: string },
  extra: Metadata = {},
): Promise<Metadata> {
  const seo = await getSeo(page);
  const title = seo?.title?.trim() || fallback.title;
  const description = seo?.description?.trim() || fallback.description;
  const image = mediaUrl(seo?.og_image_url);

  return {
    ...extra,
    title,
    description,
    openGraph: {
      ...extra.openGraph,
      title,
      description,
      ...(image && { images: [image] }),
    },
  };
}

// The pages whose wording is only ours (Seo.<key> in messages), with the
// country's name in it
export async function pageSeo(
  page: SeoPage,
  key: "home" | "market" | "prices" | "calculator" | "sellGold",
): Promise<Metadata> {
  const [t, country] = await Promise.all([getTranslations("Seo"), getSelectedCountry()]);
  const name = country?.name ?? "";
  return withSeo(page, {
    title: t(`${key}.title`, { country: name }),
    description: t(`${key}.description`, { country: name }),
  });
}
