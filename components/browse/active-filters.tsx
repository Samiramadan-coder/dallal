"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { EASE } from "@/components/motion/reveal";
import { useBrowseFilters } from "@/providers/browse-filters";
import { useActiveChips } from "./use-active-chips";

const pop = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.9 },
  transition: { duration: 0.2, ease: EASE },
};

export default function ActiveFilters() {
  const t = useTranslations("Browse");
  const { resetFilters } = useBrowseFilters();
  const chips = useActiveChips();

  return (
    <AnimatePresence initial={false}>
      {chips.length > 0 && (
        <motion.div
          className="overflow-hidden"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
        >
          <div className="relative flex flex-wrap items-center gap-2 pb-5">
            <span className="text-xs font-semibold text-muted-foreground">
              {t("active.title")}:
            </span>
            <AnimatePresence mode="popLayout" initial={false}>
              {chips.map((chip) => (
                <motion.button
                  key={chip.key}
                  layout
                  {...pop}
                  type="button"
                  onClick={chip.clear}
                  aria-label={t("active.remove", { label: chip.label })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(27,107,74,0.2)] bg-white px-3 py-1 text-xs font-semibold text-[#1B6B4A] transition-colors hover:border-[#1B6B4A]"
                >
                  {chip.label}
                  <X className="size-3" />
                </motion.button>
              ))}
              <motion.button
                layout
                key="clear-all"
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-muted-foreground hover:text-[#1B6B4A] hover:underline"
              >
                {t("active.clearAll")}
              </motion.button>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
