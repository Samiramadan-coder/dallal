import { getLocale } from "next-intl/server";

import MarkdownBlock from "@/components/reusable/markdown-block";
import { headingFont } from "@/constants/marketplace";
import type { MarkdownBlock as Block, MarkdownDocument, MarkdownSection } from "@/lib/markdown";
import { cn } from "@/lib/utils";

import FeatureList, { toFeatures } from "./feature-list";

const card =
  "rounded-2xl border border-[rgba(27,107,74,0.12)] bg-white px-5 py-7 shadow-sm sm:px-8";

const featuresOf = (block: Block) => (block.type === "list" ? toFeatures(block.items) : null);
const hasFeatures = (section: MarkdownSection) => section.content.some(featuresOf);

// Text-only sections next to each other share a row
function toRows(sections: MarkdownSection[]): MarkdownSection[][] {
  const rows: MarkdownSection[][] = [];
  for (const section of sections) {
    const last = rows.at(-1);
    if (last && last.length < 2 && !hasFeatures(last[0]) && !hasFeatures(section)) {
      last.push(section);
    } else rows.push([section]);
  }
  return rows;
}

// The About text the admin writes (GET /v1/pages/about): lists of titled
// points become cards, the other sections white boxes
export default async function Story({ intro, sections }: MarkdownDocument) {
  const font = headingFont(await getLocale());
  // A white box reaches up into the hero; a bare heading would be unreadable there
  const startsWithCard = intro.length > 0 || (sections.length > 0 && !hasFeatures(sections[0]));

  return (
    <div
      className={cn(
        "relative mx-auto flex max-w-5xl flex-col gap-14 px-6 pb-20",
        startsWithCard ? "-mt-12" : "pt-14",
      )}
    >
      {intro.length > 0 && (
        <div className={card}>
          {intro.map((block, i) => (
            <MarkdownBlock key={i} block={block} font={font} />
          ))}
        </div>
      )}
      {toRows(sections).map((row) =>
        hasFeatures(row[0]) ? (
          <section key={row[0].id} id={row[0].id} className="scroll-mt-40">
            <h2
              className={cn(
                font,
                "mb-7 text-center text-2xl font-bold leading-snug text-foreground md:text-3xl",
              )}
            >
              {row[0].title}
            </h2>
            {row[0].content.map((block, i) => {
              const features = featuresOf(block);
              return features && block.type === "list" ? (
                <FeatureList
                  key={i}
                  features={features}
                  ordered={Boolean(block.ordered)}
                  font={font}
                />
              ) : (
                <MarkdownBlock key={i} block={block} font={font} />
              );
            })}
          </section>
        ) : (
          <div key={row[0].id} className={cn("grid gap-4", row.length > 1 && "md:grid-cols-2")}>
            {row.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className={cn(card, "scroll-mt-40", row.length === 1 && "text-center")}
              >
                <h2
                  className={cn(font, "mb-3 text-xl font-bold leading-snug text-foreground md:text-2xl")}
                >
                  {section.title}
                </h2>
                {section.content.map((block, i) => (
                  <MarkdownBlock key={i} block={block} font={font} />
                ))}
              </section>
            ))}
          </div>
        ),
      )}
    </div>
  );
}
