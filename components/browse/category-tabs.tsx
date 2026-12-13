"use client";

import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import CategoryIcon from "@/components/reusable/category-icon";
import { getCategoryFilterParams } from "@/lib/browse-params";
import { useBrowseFilters } from "@/providers/browse-filters";

export default function CategoryTabs() {
  const t = useTranslations("Browse");
  const { categories, activeCategory, selectCategory, facets } =
    useBrowseFilters();
  const searchParams = useSearchParams();

  // Names come from the catalog, already in the page's language
  const tabs = [
    { key: "", label: t("all"), icon: null },
    ...categories.map((c) => ({ key: c.key, label: c.name, icon: c.icon })),
  ];
  const activeKey = activeCategory?.key ?? "";
  // Only sent while no category is picked
  const counts = new Map(facets.categories?.map((c) => [c.value, c.count]));

  // The tab's own URL, for crawlers and "open in new tab": the current one
  // without the old category's filters and page
  const hrefFor = (key: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (activeCategory && key !== activeKey) {
      for (const name of getCategoryFilterParams(activeCategory)) {
        params.delete(name);
      }
    }
    params.delete("page");
    if (key) params.set("category", key);
    else params.delete("category");
    const query = params.toString();
    return query ? `/browse?${query}` : "/browse";
  };

  return (
    <div className="-mx-4 flex items-center gap-4 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
      <div
        role="tablist"
        aria-label={t("categoriesLabel")}
        className="flex w-fit shrink-0 items-center gap-1 rounded-xl border border-[rgba(27,107,74,0.1)] bg-white p-1 shadow-sm"
      >
        {tabs.map((tab) => {
          const active = activeKey === tab.key;
          return (
            <Link
              key={tab.key || "all"}
              href={hrefFor(tab.key)}
              scroll={false}
              role="tab"
              aria-selected={active}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                // Through the filters, so the results show as loading
                event.preventDefault();
                selectCategory(tab.key || null);
              }}
              className={cn(
                "relative flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold tracking-wide transition-colors duration-150",
                active
                  ? "text-card-foreground"
                  : "text-[#4A4840] hover:bg-[rgba(27,107,74,0.06)] hover:text-[#1B6B4A]",
              )}
            >
              {active && (
                <motion.span
                  layoutId="browse-category-pill"
                  className="absolute inset-0 rounded-lg bg-[#1B6B4A] shadow-sm"
                />
              )}
              <CategoryIcon
                icon={tab.icon}
                className={cn(
                  "relative size-4",
                  active ? "text-[#E8D5A0]" : "text-muted-foreground",
                )}
              />
              <span className="relative">{tab.label}</span>
              {counts.has(tab.key) && (
                <span className="relative text-xs opacity-70">
                  {counts.get(tab.key)}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      <Link
        href="/market"
        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-bold text-[#1B6B4A] hover:underline"
      >
        {t("individualMarket")}
        <ArrowRight className="size-4 rtl:rotate-180" />
      </Link>
    </div>
  );
}
