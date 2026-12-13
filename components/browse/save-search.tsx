"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuthGate, useResumeAction } from "@/providers/auth-gate";
import { useBrowseFilters } from "@/providers/browse-filters";
import SaveSearchForm from "./save-search-form";

// "Save this search": asks for an account (no ID needed), then for the
// alert's name and frequency
export default function SaveSearch() {
  const t = useTranslations("Browse");
  const { requireAuth } = useAuthGate();
  const { resultsKey } = useBrowseFilters();
  const [open, setOpen] = useState(false);
  // The filled bookmark lasts until the results change
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const saved = savedKey === resultsKey;

  useResumeAction(
    (action) => action.type === "save-search",
    () => setOpen(true),
  );

  return (
    <>
      <button
        type="button"
        onClick={() =>
          requireAuth({ type: "save-search" }, () => setOpen(true), "signIn")
        }
        className="inline-flex items-center gap-2 rounded-lg border border-primary/50 bg-primary/10 px-3.5 py-2 text-sm font-semibold text-[#8B6914] transition-colors hover:bg-primary/18"
      >
        <motion.span
          initial={false}
          animate={{ scale: saved ? [1, 1.45, 1] : 1 }}
          transition={{ duration: 0.4 }}
        >
          <Bookmark className={cn("size-4", saved && "fill-current")} />
        </motion.span>
        {t("toolbar.saveSearch")}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-white text-foreground">
          <DialogHeader>
            <DialogTitle className="font-bold">
              {t("saveSearch.title")}
            </DialogTitle>
            <DialogDescription>{t("saveSearch.description")}</DialogDescription>
          </DialogHeader>
          <SaveSearchForm
            onSaved={() => {
              setSavedKey(resultsKey);
              setOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
