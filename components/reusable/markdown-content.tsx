import { parseMarkdown } from "@/lib/markdown";
import { cn } from "@/lib/utils";

import MarkdownBlock from "./markdown-block";

// A whole admin-written Markdown body (About, help articles): the intro, then
// each # / ## section with its heading
export default function MarkdownContent({ body, font }: { body: string; font: string }) {
  const { intro, sections } = parseMarkdown(body);

  return (
    <div>
      {intro.map((block, i) => (
        <MarkdownBlock key={i} block={block} font={font} />
      ))}
      {sections.map((section) => (
        <section key={section.id} id={section.id} className="mt-9 scroll-mt-40 first:mt-0">
          <h2 className={cn(font, "mb-4 text-xl font-bold leading-snug text-foreground")}>
            {section.title}
          </h2>
          {section.content.map((block, i) => (
            <MarkdownBlock key={i} block={block} font={font} />
          ))}
        </section>
      ))}
    </div>
  );
}
