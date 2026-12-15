import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { loadLegal, type LegalView } from "@/lib/legal-content";

const DESCRIPTION_KEY = {
  terms: "termsIntro",
  privacy: "privacyIntro",
  prohibited: "prohibitedIntro",
} as const;

// Title from the admin's page (or the built-in one); the requests are cached
export async function legalMetadata(view: LegalView): Promise<Metadata> {
  const [t, doc] = await Promise.all([getTranslations("Legal"), loadLegal(view)]);
  return { title: doc.title, description: t(DESCRIPTION_KEY[view]) };
}
