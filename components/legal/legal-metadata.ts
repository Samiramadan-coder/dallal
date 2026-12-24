import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { loadLegal, type LegalView } from "@/lib/legal-content";
import { withSeo } from "@/lib/seo-metadata";

const DESCRIPTION_KEY = {
  terms: "termsIntro",
  privacy: "privacyIntro",
  prohibited: "prohibitedIntro",
} as const;

// The admin's SEO wording (GET /v1/seo) for terms and privacy, else the
// title of the admin's page (or the built-in one); the requests are cached
export async function legalMetadata(view: LegalView): Promise<Metadata> {
  const [t, doc] = await Promise.all([getTranslations("Legal"), loadLegal(view)]);
  const own = { title: doc.title, description: t(DESCRIPTION_KEY[view]) };
  // GET /v1/seo has no page for the prohibited items
  return view === "prohibited" ? own : withSeo(view, own);
}
