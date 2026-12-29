import { getLocale } from "next-intl/server";

import MarkdownBlock from "@/components/reusable/markdown-block";
import { headingFont } from "@/constants/marketplace";
import type { MarkdownBlock as Block, MarkdownDocument } from "@/lib/markdown";

import Band from "./band";
import SectionList from "./section-list";

// The About text the admin writes (GET /v1/pages/about): each # / ## heading
// is a strip of the page
export default async function Story({ intro, sections }: MarkdownDocument) {
  const locale = await getLocale();
  const font = headingFont(locale);
  const block = (b: Block, i: number) =>
    b.type === "list" ? (
      <SectionList key={i} items={b.items} ordered={Boolean(b.ordered)} locale={locale} />
    ) : (
      <MarkdownBlock key={i} block={b} font={font} />
    );

  return (
    <>
      {intro.length > 0 && (
        <div className="mx-auto max-w-4xl px-6 py-12">{intro.map(block)}</div>
      )}
      {sections.map((section, i) => (
        <Band
          key={section.id}
          id={section.id}
          title={section.title}
          white={i % 2 === 1}
          locale={locale}
        >
          {section.content.map(block)}
        </Band>
      ))}
    </>
  );
}
