"use client";

import { useLocale, useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { findBannedWords } from "@/lib/market/banned-words";
import { useListingValues, useListingWizard } from "./context";
import { noticeClass } from "./styles";

// Individual market: warns that the title or description will likely send
// the listing to review. Never blocks
export default function BannedWordWarning({ className }: { className?: string }) {
  const t = useTranslations("ListingForm");
  const locale = useLocale();
  const { mode } = useListingWizard();
  const { attributes } = useListingValues();
  if (mode !== "personal") return null;

  const words = findBannedWords(`${attributes?.title ?? ""} ${attributes?.description ?? ""}`);
  if (!words.length) return null;

  const list = new Intl.ListFormat(locale).format(words.map((word) => `«${word}»`));
  return (
    <p role="status" className={cn(noticeClass, className)}>
      {t("bannedWord", { words: list })}
    </p>
  );
}
