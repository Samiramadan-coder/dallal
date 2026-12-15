import { Plus, Minus, ArrowRight } from "lucide-react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { Link } from "@/i18n/navigation";
import { AccordionItem, AccordionContent } from "../ui/accordion";

// href + more: a link under the answer (e.g. to the full help article)
export default function FaqQuestion({
  value,
  question,
  answer,
  href,
  more,
}: {
  value: string;
  question: string;
  answer: string;
  href?: string;
  more?: string;
}) {
  return (
    <AccordionItem value={value} className="border-border/70">
      <AccordionPrimitive.Header className="flex">
        <AccordionPrimitive.Trigger
          className="
            group
            flex
            w-full
            items-center
            justify-between
            gap-5
            py-5
            text-start
            outline-none
          "
        >
          <span
            className="
              text-sm
              font-semibold
              text-foreground
              transition-colors
              duration-200
              group-data-[state=open]:text-accent
            "
          >
            {question}
          </span>

          <span
            className="
              relative
              flex
              size-7
              shrink-0
              items-center
              justify-center
              rounded-full
              bg-accent/8
              text-accent
              transition-colors
              duration-200
              group-data-[state=open]:bg-accent
              group-data-[state=open]:text-accent-foreground
            "
          >
            <Plus
              className="
                absolute
                size-4
                transition-opacity
                duration-200
                group-data-[state=open]:opacity-0
              "
              strokeWidth={1.8}
            />

            <Minus
              className="
                absolute
                size-4
                opacity-0
                transition-opacity
                duration-200
                group-data-[state=open]:opacity-100
              "
              strokeWidth={1.8}
            />
          </span>
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>

      <AccordionContent className="max-w-162.5 pb-6 pe-12 text-sm leading-relaxed text-muted-foreground">
        {answer}
        {href && more && (
          <Link
            href={href}
            className="mt-2 flex w-fit items-center gap-1 text-[13px] font-semibold text-accent hover:underline"
          >
            {more}
            <ArrowRight aria-hidden className="size-3.5 rtl:rotate-180" />
          </Link>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}
