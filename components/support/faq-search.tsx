"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { debounce, defaultRateLimit, parseAsString, useQueryState } from "nuqs";

// Only sets ?q= in the URL: the page filters the questions on the server
const qParser = parseAsString.withDefault("").withOptions({
  history: "replace",
  shallow: false,
  scroll: false,
  limitUrlUpdates: debounce(300),
});

export default function FaqSearch() {
  const t = useTranslations("Support.search");
  const [q, setQ] = useQueryState("q", qParser);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        void setQ(q || null, { limitUrlUpdates: defaultRateLimit });
      }}
    >
      <label htmlFor="support-search" className="sr-only">
        {t("label")}
      </label>
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute inset-s-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          id="support-search"
          type="search"
          value={q}
          onChange={(e) => void setQ(e.target.value || null)}
          placeholder={t("placeholder")}
          className="h-12 w-full rounded-xl border border-[#e2d9c6] bg-white ps-11 pe-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#1B6B4A] focus:outline-none focus:ring-2 focus:ring-[#1B6B4A]/15"
        />
      </div>
    </form>
  );
}
