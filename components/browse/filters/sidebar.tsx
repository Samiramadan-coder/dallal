"use client";

import { useTranslations } from "next-intl";
import { useBrowseFilters } from "@/providers/browse-filters";
import FilterFields from "./filter-fields";

export default function FiltersSidebar() {
  const t = useTranslations("Browse.filters");
  const { resetFilters, hasFilters, activeCategory } = useBrowseFilters();

  return (
    <aside className="sticky top-36 hidden w-72 shrink-0 overflow-y-auto rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white px-5 py-3 shadow-sm lg:block">
      <div className="py-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-foreground">{t("title")}</h2>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#1B6B4A] hover:underline"
            >
              {t("reset")}
            </button>
          )}
        </div>
        {activeCategory && (
          <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#D9B55A]">
            {t("categoryFilters", { category: activeCategory.name })}
          </p>
        )}
      </div>
      <FilterFields />
    </aside>
  );
}
