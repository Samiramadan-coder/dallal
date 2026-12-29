import { Camera, FileText, MessageSquare, ShieldCheck } from "lucide-react";

import MarkdownInline from "@/components/reusable/markdown-inline";
import { headingFont } from "@/constants/marketplace";
import { cn } from "@/lib/utils";

const ICONS = [Camera, FileText, MessageSquare, ShieldCheck];

type Point = { title: string; text: string };

// "**Buyers:** Browse items…" → its title and text. null when an item isn't
// written that way
function toPoints(items: string[]): Point[] | null {
  const points = items.map((item) => {
    const match = /^\*\*(.+?)\*\*\s*[:：-]?\s*(.+)$/.exec(item);
    return match && { title: match[1].replace(/\s*[:：]$/, ""), text: match[2] };
  });
  return points.every((p) => p !== null) ? points : null;
}

// A list in the admin's text, by how it is written:
// 1. numbered "**Title:** text" → cards
// - bulleted "**Title:** text" → points with an icon
// - bulleted short lines → small tiles
export default function SectionList({
  items,
  ordered,
  locale,
}: {
  items: string[];
  ordered: boolean;
  locale: string;
}) {
  const font = headingFont(locale);
  const points = toPoints(items);

  if (!points) {
    return (
      <ul className="mt-4 grid gap-3 first:mt-0 sm:grid-cols-3">
        {items.map((item) => (
          <li
            key={item}
            className="rounded-xl border border-[#e8e1d3] bg-white px-4 py-3.5 text-sm font-semibold text-[#0F4A31]"
          >
            <MarkdownInline text={item} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className={cn("mt-4 grid first:mt-0 sm:grid-cols-3", ordered ? "gap-4" : "gap-8")}>
      {points.map((point, i) => {
        const Icon = ICONS[i % ICONS.length];
        return (
          <li
            key={point.title}
            className={cn(ordered && "rounded-xl border border-[#e8e1d3] bg-[#f9f6ef] p-5")}
          >
            {!ordered && (
              <span className="mb-4 flex size-10 items-center justify-center rounded-xl bg-card text-primary">
                <Icon aria-hidden className="size-5" />
              </span>
            )}
            <h3
              className={cn(
                font,
                "text-base font-bold leading-snug",
                ordered ? "text-[#0F4A31]" : "text-foreground",
              )}
            >
              {point.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              <MarkdownInline text={point.text} />
            </p>
          </li>
        );
      })}
    </ul>
  );
}
