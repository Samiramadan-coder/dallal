"use client";

import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import { LayoutGrid, List, Map } from "lucide-react";
import { useBrowseFilters } from "@/providers/browse-filters";
import type { ViewOption } from "@/lib/browse-params";

const views: { key: ViewOption; icon: typeof LayoutGrid }[] = [
  { key: "grid", icon: LayoutGrid },
  { key: "list", icon: List },
  { key: "map", icon: Map },
];

export default function ViewToggle() {
  const t = useTranslations("Browse.toolbar");
  const { filters, setFilters } = useBrowseFilters();

  return (
    <div
      role="group"
      aria-label={t("layout")}
      className="flex rounded-lg border border-[rgba(27,107,74,0.15)] bg-white p-0.5"
    >
      {views.map(({ key, icon: Icon }) => {
        const active = filters.view === key;
        return (
          <button
            key={key}
            type="button"
            aria-label={t(key)}
            aria-pressed={active}
            onClick={() => setFilters({ view: key === "grid" ? null : key })}
            className={cn(
              "relative rounded-md p-2 transition-colors",
              active
                ? "text-card-foreground"
                : "text-muted-foreground hover:text-[#1B6B4A]",
            )}
          >
            {active && (
              <motion.span
                layoutId="browse-view-pill"
                className="absolute inset-0 rounded-md bg-[#1B6B4A]"
              />
            )}
            <Icon className="relative size-4" />
          </button>
        );
      })}
    </div>
  );
}
