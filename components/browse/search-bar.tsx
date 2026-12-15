"use client";

import { Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useBrowseFilters } from "@/providers/browse-filters";
import SearchSuggestions, { optionId, type Suggestion } from "./search-suggestions";

export type SearchStore = { name: string; slug: string };

// Rows per group of the dropdown
const LIMIT = { category: 4, store: 4, term: 5 };
const LISTBOX_ID = "browse-search-suggestions";

export default function SearchBar({ stores = [] }: { stores?: SearchStore[] }) {
  const t = useTranslations("Browse.search");
  const router = useRouter();
  const { filters, setFilters, categories, selectCategory } = useBrowseFilters();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  // ⌘K / Ctrl+K focuses the search field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // The dropdown's own rows (not the listings) narrowed to what is typed
  const items = useMemo<Suggestion[]>(() => {
    const q = filters.q.trim().toLowerCase();
    const take = <T extends Suggestion>(list: T[]) =>
      list
        .filter((item) => item.label.toLowerCase().includes(q))
        .slice(0, list[0] ? LIMIT[list[0].kind] : 0);
    const terms = t.raw("popularTerms") as string[];
    return [
      ...take(categories.map((c) => ({ kind: "category" as const, key: c.key, label: c.name }))),
      ...take(stores.map((s) => ({ kind: "store" as const, slug: s.slug, label: s.name }))),
      ...take(terms.map((label) => ({ kind: "term" as const, label }))),
    ];
  }, [filters.q, categories, stores, t]);

  const shown = open && items.length > 0;

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  const pick = (item: Suggestion) => {
    close();
    if (item.kind === "store") {
      router.push(`/store/${item.slug}`);
    } else if (item.kind === "category") {
      // The typed text was only there to find the category
      setFilters({ q: null });
      selectCategory(item.key);
      inputRef.current?.blur();
    } else {
      setFilters({ q: item.label });
      inputRef.current?.blur();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      if (shown) close();
      else inputRef.current?.blur();
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      if (!items.length) return;
      // Cycles through the rows and back to the field itself (-1)
      const step = e.key === "ArrowDown" ? 1 : -1;
      const slots = items.length + 1;
      setActive((i) => ((i + 1 + step + slots) % slots) - 1);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (shown && items[active]) pick(items[active]);
      else close();
    }
  };

  return (
    <div className="group relative">
      <div className="relative flex items-center overflow-hidden rounded-2xl border border-[rgba(27,107,74,0.14)] bg-white shadow-sm transition-all duration-200 group-focus-within:border-[#1B6B4A] group-focus-within:shadow-[0_0_0_3px_rgba(27,107,74,0.1)]">
        <Search
          aria-hidden
          className="pointer-events-none absolute inset-s-5 size-4.25 text-muted-foreground transition-colors group-focus-within:text-[#1B6B4A]"
        />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={shown}
          aria-controls={LISTBOX_ID}
          aria-autocomplete="list"
          aria-activedescendant={shown && active >= 0 ? optionId(active) : undefined}
          value={filters.q}
          onChange={(e) => {
            setFilters({ q: e.target.value || null });
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={close}
          onKeyDown={onKeyDown}
          placeholder={t("placeholder")}
          aria-label={t("label")}
          className="w-full bg-transparent py-4 ps-13 pe-14 text-sm font-medium text-foreground placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {filters.q ? (
          <button
            type="button"
            aria-label={t("clear")}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setFilters({ q: null });
              inputRef.current?.focus();
            }}
            className="absolute inset-e-4 rounded-full p-1 text-muted-foreground transition-colors hover:bg-[rgba(27,107,74,0.06)] hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        ) : (
          <div className="absolute inset-e-4 hidden select-none items-center rounded-md border border-[rgba(27,107,74,0.12)] px-1.5 py-0.5 font-mono text-[10px] tracking-wide text-muted-foreground sm:flex">
            ⌘ K
          </div>
        )}
      </div>

      {shown && (
        <SearchSuggestions
          id={LISTBOX_ID}
          items={items}
          activeIndex={active}
          onPick={pick}
          onNavigate={close}
        />
      )}
    </div>
  );
}
