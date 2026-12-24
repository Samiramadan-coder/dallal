import "server-only";

import { notFound } from "next/navigation";

import { redirect } from "@/i18n/server-navigation";
import { resolveLocale } from "@/lib/api/locale";
import { getFormatter, getTranslations } from "next-intl/server";

import { PROHIBITED_HEADING, type LegalDocument } from "@/constants/legal";
import { getStaticPage } from "@/lib/api/content";
import { parseMarkdown, type MarkdownBlock, type MarkdownSection } from "@/lib/markdown";

export type LegalView = "terms" | "privacy" | "prohibited";

export type LoadedLegal = {
  title: string;
  date: string;
  // Text above the first section; null = use the translated intro
  intro: MarkdownBlock[] | null;
  sections: MarkdownSection[];
};

// The admin's page for the URL country (else the one for every country),
// split into numbered sections by its # / ## headings. Not published → 404,
// couldn't be loaded → the error page
async function loadDocument(doc: LegalDocument): Promise<LoadedLegal> {
  const page = await getStaticPage(doc);
  if (page === undefined) throw new Error(`The ${doc} page couldn't be loaded`);
  if (!page?.body.trim()) notFound();

  const format = await getFormatter();
  const { intro, sections } = parseMarkdown(page.body);
  const date = format.dateTime(new Date(page.updated_at), { dateStyle: "long" });

  // No headings at all: the whole text is one section without a heading
  if (sections.length === 0) {
    return { title: page.title, date, intro: null, sections: [{ id: doc, title: "", content: intro }] };
  }
  return { title: page.title, date, intro: intro.length ? intro : null, sections };
}

// Whether the terms have a prohibited-items section (the tab shows only then)
export async function hasProhibitedSection(): Promise<boolean> {
  const page = await getStaticPage("terms");
  if (!page?.body.trim()) return false;
  return parseMarkdown(page.body).sections.some((s) => PROHIBITED_HEADING.test(s.title));
}

// Terms, Privacy, or just the terms' prohibited-items section. While the
// terms have none, links to it (the footer) open the terms instead
export async function loadLegal(view: LegalView): Promise<LoadedLegal> {
  if (view !== "prohibited") return loadDocument(view);

  const [terms, t] = await Promise.all([loadDocument("terms"), getTranslations("Legal")]);
  const section = terms.sections.find((s) => PROHIBITED_HEADING.test(s.title));
  if (!section) return redirect({ href: "/legal/terms", locale: await resolveLocale() });

  return { title: t("prohibited"), date: terms.date, intro: null, sections: [section] };
}
