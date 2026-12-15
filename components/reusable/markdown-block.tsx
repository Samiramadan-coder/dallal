import { AlertTriangle, ChevronRight, Info, Shield } from "lucide-react";

import type { MarkdownBlock as Block } from "@/lib/markdown";
import { cn } from "@/lib/utils";

import MarkdownInline from "./markdown-inline";

const callouts = {
  warning: {
    box: "bg-[rgba(180,83,9,0.06)] border-[rgba(180,83,9,0.25)]",
    icon: <AlertTriangle size={16} className="mt-0.5 shrink-0 text-[#B45309]" aria-hidden />,
  },
  danger: {
    box: "bg-destructive/6 border-destructive/25",
    icon: <Shield size={16} className="mt-0.5 shrink-0 text-destructive" aria-hidden />,
  },
  info: {
    box: "bg-[rgba(27,107,74,0.06)] border-[rgba(27,107,74,0.18)]",
    icon: <Info size={16} className="mt-0.5 shrink-0 text-[#1B6B4A]" aria-hidden />,
  },
};

// One paragraph, heading, list or callout of a legal page or help article
export default function MarkdownBlock({ block, font }: { block: Block; font: string }) {
  switch (block.type) {
    case "p":
      return (
        <p className="mt-4 text-[15px] leading-relaxed text-[#4A4840] first:mt-0">
          <MarkdownInline text={block.text} />
        </p>
      );
    case "h4":
      return (
        <h3
          className={cn(
            font,
            "mb-2 mt-7 flex items-center gap-2 text-base font-semibold text-foreground first:mt-0",
          )}
        >
          <span className="h-4 w-1 shrink-0 rounded-full bg-primary" />
          <MarkdownInline text={block.text} />
        </h3>
      );
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List className="mt-4 space-y-2.5 first:mt-0">
          {block.items.map((item, i) => (
            <li
              key={i}
              className="flex items-start gap-3 text-[15px] leading-relaxed text-[#4A4840]"
            >
              {block.ordered ? (
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[rgba(27,107,74,0.08)] text-[11px] font-bold text-[#1B6B4A]">
                  {i + 1}
                </span>
              ) : (
                <ChevronRight
                  size={14}
                  className="mt-1 shrink-0 text-[#1B6B4A] rtl:rotate-180"
                  aria-hidden
                />
              )}
              <span>
                <MarkdownInline text={item} />
              </span>
            </li>
          ))}
        </List>
      );
    }
    case "callout": {
      const c = callouts[block.variant];
      return (
        <div className={cn("mt-5 flex gap-3 rounded-xl border p-4 first:mt-0", c.box)}>
          {c.icon}
          <p className="text-[14px] leading-relaxed text-[#4A4840]">
            <MarkdownInline text={block.text} />
          </p>
        </div>
      );
    }
  }
}
