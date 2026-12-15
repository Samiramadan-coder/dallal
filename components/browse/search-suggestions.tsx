"use client";

import { Store, Tag, TrendingUp, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export type Suggestion =
  | { kind: "category"; key: string; label: string }
  | { kind: "store"; slug: string; label: string }
  | { kind: "term"; label: string };

const GROUPS = [
  { kind: "category", title: "categories", icon: Tag },
  { kind: "store", title: "stores", icon: Store },
  { kind: "term", title: "popular", icon: TrendingUp },
] as const satisfies readonly {
  kind: Suggestion["kind"];
  title: string;
  icon: LucideIcon;
}[];

export const optionId = (index: number) => `browse-search-option-${index}`;

// The search field's dropdown, in groups. `items` is flat so the arrow keys
// can walk through every group
export default function SearchSuggestions({
  id,
  items,
  activeIndex,
  onPick,
  onNavigate,
}: {
  id: string;
  items: Suggestion[];
  activeIndex: number;
  // A category or term was clicked
  onPick: (item: Suggestion) => void;
  // A store link was clicked: the link itself navigates
  onNavigate: () => void;
}) {
  const t = useTranslations("Browse.search");

  return (
    <div
      id={id}
      role="listbox"
      aria-label={t("suggestions")}
      // Keeps the focus in the field, so a click isn't lost to its blur
      onMouseDown={(e) => e.preventDefault()}
      className="scrollbar-soft absolute inset-x-0 top-full z-30 mt-2 max-h-[min(28rem,70vh)] overflow-y-auto rounded-2xl border border-[rgba(27,107,74,0.14)] bg-white py-2 shadow-[0_12px_40px_rgba(0,0,0,0.12)]"
    >
      {GROUPS.map(({ kind, title, icon: Icon }) => {
        const group = items
          .map((item, index) => ({ item, index }))
          .filter(({ item }) => item.kind === kind);
        if (!group.length) return null;

        return (
          <div key={kind} role="group" aria-label={t(title)} className="py-1">
            <p
              aria-hidden
              className="px-5 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground"
            >
              {t(title)}
            </p>
            {group.map(({ item, index }) => {
              const className = cn(
                "flex w-full items-center gap-3 px-5 py-2 text-start text-sm text-foreground transition-colors hover:bg-[rgba(27,107,74,0.06)]",
                index === activeIndex && "bg-[rgba(27,107,74,0.06)]",
              );
              const content = (
                <>
                  <Icon aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate">{item.label}</span>
                </>
              );
              const common = {
                id: optionId(index),
                role: "option",
                "aria-selected": index === activeIndex,
                tabIndex: -1,
                className,
              } as const;

              // Stores are real links: "open in new tab" and crawlers
              return item.kind === "store" ? (
                <Link
                  key={`store-${item.slug}`}
                  href={`/store/${item.slug}`}
                  {...common}
                  onClick={onNavigate}
                >
                  {content}
                </Link>
              ) : (
                <button
                  key={`${item.kind}-${item.label}`}
                  type="button"
                  {...common}
                  onClick={() => onPick(item)}
                >
                  {content}
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
