"use client";

import { SlidersHorizontal } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "../ui/sheet";
import { useBrowseFilters } from "@/providers/browse-filters";
import { FilterFields } from "./filters";

// The filters as a drawer, below the desktop sidebar's breakpoint
export default function MobileFilters({ count }: { count: number }) {
  const locale = useLocale();
  const t = useTranslations("Browse.filters");
  const { resetFilters } = useBrowseFilters();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-[rgba(27,107,74,0.2)] bg-white px-3.5 py-2 text-sm font-semibold text-[#1B6B4A] lg:hidden"
        >
          <SlidersHorizontal className="size-4" />
          {t("title")}
        </button>
      </SheetTrigger>
      <SheetContent
        side={locale === "ar" ? "right" : "left"}
        className="w-[88%] gap-0 bg-white text-foreground sm:max-w-sm"
        aria-describedby={undefined}
      >
        <SheetHeader className="border-b border-[rgba(27,107,74,0.08)]">
          <SheetTitle className="text-sm font-bold text-foreground">
            {t("title")}
          </SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-5 py-3">
          <FilterFields />
        </div>
        <SheetFooter className="flex-row gap-2 border-t border-[rgba(27,107,74,0.08)]">
          <button
            type="button"
            onClick={resetFilters}
            className="flex-1 rounded-lg border border-[rgba(27,107,74,0.2)] px-4 py-2.5 text-sm font-semibold text-[#1B6B4A]"
          >
            {t("reset")}
          </button>
          <SheetClose asChild>
            <button
              type="button"
              className="flex-1 rounded-lg bg-[#1B6B4A] px-4 py-2.5 text-sm font-semibold text-card-foreground"
            >
              {t("showResults", { count })}
            </button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
