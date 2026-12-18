import { ArrowRight } from "lucide-react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import MarkdownInline from "@/components/reusable/markdown-inline";
import { Link } from "@/i18n/navigation";

// href: a help article's page, linked below its excerpt (with the `more` label)
export type FaqEntry = { key: string; question: string; answer: string; href?: string };

// One category: an eyebrow, then its questions in a white card
export default function FaqGroup({
  id,
  title,
  items,
  // Searching opens every match
  expanded,
  more,
}: {
  id: string;
  title: string;
  items: FaqEntry[];
  expanded: boolean;
  more?: string;
}) {
  return (
    <section aria-labelledby={`faq-${id}`}>
      <h3
        id={`faq-${id}`}
        className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1B6B4A]"
      >
        {title}
      </h3>
      <Accordion
        // A new key when the search changes, so defaultValue applies again
        key={expanded ? "open" : "closed"}
        type="multiple"
        defaultValue={expanded ? items.map((item) => item.key) : []}
        className="overflow-hidden rounded-xl border border-[#e8e1d3] bg-white"
      >
        {items.map((item) => (
          <AccordionItem key={item.key} value={item.key} className="border-[#efe8db]">
            <AccordionTrigger className="rounded-none px-4 py-3.5 text-sm font-semibold text-foreground hover:no-underline md:px-5">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 leading-relaxed text-muted-foreground md:px-5">
              <MarkdownInline text={item.answer} />
              {item.href && more && (
                <Link
                  href={item.href}
                  className="mt-2 flex w-fit items-center gap-1 text-[13px] font-semibold text-[#1B6B4A] hover:underline"
                >
                  {more}
                  <ArrowRight aria-hidden className="size-3.5 rtl:rotate-180" />
                </Link>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
