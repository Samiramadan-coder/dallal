import { getLocale, getTranslations } from "next-intl/server";

import MarkdownBlock from "@/components/reusable/markdown-block";
import { headingFont } from "@/constants/marketplace";
import { legalEmail } from "@/constants/legal";
import { loadLegal, type LegalView } from "@/lib/legal-content";
import type { MarkdownSection } from "@/lib/markdown";
import { cn } from "@/lib/utils";

import LegalToc from "./toc";

const INTRO_KEY = {
  terms: "termsIntro",
  privacy: "privacyIntro",
  prohibited: "prohibitedIntro",
} as const;

function Section({
  section,
  number,
  font,
}: {
  section: MarkdownSection;
  number: number;
  font: string;
}) {
  return (
    <section
      id={section.id}
      className="scroll-mt-40 border-b border-[rgba(27,107,74,0.08)] pb-10 pt-10 first:pt-0 last:border-0 last:pb-0"
    >
      {section.title && (
        <div className="mb-5 flex items-start gap-4">
          <span
            className={cn(
              font,
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-card text-sm font-bold text-primary",
            )}
          >
            {number}
          </span>
          <h2
            className={cn(
              font,
              "mt-1 text-2xl font-bold leading-snug text-foreground",
            )}
          >
            {section.title}
          </h2>
        </div>
      )}
      <div className={section.title ? "sm:ps-13" : undefined}>
        {section.content.map((block, i) => (
          <MarkdownBlock key={i} block={block} font={font} />
        ))}
      </div>
    </section>
  );
}

// A legal page: the admin's text for the URL country, else the built-in one
export default async function LegalDocument({ view }: { view: LegalView }) {
  const [locale, t, doc] = await Promise.all([
    getLocale(),
    getTranslations("Legal"),
    loadLegal(view),
  ]);
  const font = headingFont(locale);
  const { title, date, intro, sections } = doc;

  return (
    <div className="flex items-start gap-10">
      <aside className="sticky top-36 hidden w-64 shrink-0 lg:block">
        <div className="mb-5 rounded-xl border border-[rgba(27,107,74,0.1)] bg-white p-4 shadow-sm">
          <p
            className={cn(
              font,
              "mb-1 text-sm font-bold leading-snug text-foreground",
            )}
          >
            {title}
          </p>
          <p className="text-[11px] text-muted-foreground">{t("company")}</p>
          <div className="mt-3 flex items-center gap-1.5 border-t border-[rgba(27,107,74,0.08)] pt-3">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3DAF77]" />
            <span className="text-[11px] text-muted-foreground">
              {t("lastUpdatedOn", { date })}
            </span>
          </div>
        </div>
        {sections.length > 1 && (
          <LegalToc
            items={sections.map(({ id, title }) => ({ id, title }))}
            label={t("tableOfContents")}
            heading={t("contents")}
          />
        )}
      </aside>

      <article className="min-w-0 flex-1">
        <div className="mb-8 rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white px-5 py-7 shadow-sm sm:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.24em] text-primary">
                {t("legalEyebrow")}
              </p>
              <h1
                className={cn(
                  font,
                  "text-3xl font-bold leading-snug text-foreground",
                )}
              >
                {title}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {t("lastUpdated")}{" "}
                <span className="font-medium text-[#4A4840]">{date}</span>
              </p>
            </div>
            {sections.length > 1 && (
              <div className="shrink-0 rounded-lg border border-[rgba(27,107,74,0.12)] bg-[rgba(27,107,74,0.07)] px-4 py-2 text-[12px] font-medium text-[#1B6B4A]">
                {t("sections", { count: sections.length })}
              </div>
            )}
          </div>
          <div className="mt-4 max-w-2xl">
            {intro ? (
              intro.map((block, i) => (
                <MarkdownBlock key={i} block={block} font={font} />
              ))
            ) : (
              <p className="text-[14px] leading-relaxed text-[#4A4840]">
                {t(INTRO_KEY[view])}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white px-5 py-8 shadow-sm sm:px-8">
          {sections.map((section, i) => (
            <Section
              key={section.id}
              section={section}
              number={i + 1}
              font={font}
            />
          ))}
        </div>

        <p className="mt-8 pb-4 text-center text-[12px] text-muted-foreground">
          {t("contact")}{" "}
          <a
            href={`mailto:${legalEmail}`}
            className="text-[#1B6B4A] hover:underline"
          >
            {legalEmail}
          </a>
        </p>
      </article>
    </div>
  );
}
