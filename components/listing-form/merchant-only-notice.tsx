"use client";

import { ArrowLeft, Store } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

// Shown to individuals on step 1: gold and bullion are merchant categories,
// so they're pointed at selling to merchants, or at the individual market's
// categories below
const SELL_TO_MERCHANTS = "/sell/new";

export default function MerchantOnlyNotice() {
  const t = useTranslations("ListingForm.category.merchantOnly");

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-xl border border-[#efe2bf] bg-[#fdf8ea] p-4 sm:flex-row sm:items-center">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#f5efe1] text-[#8a6d1f]">
        <Store className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-[#1A1A14]">{t("title")}</p>
        <p className="mt-0.5 text-sm text-[#6B5418]">{t("body")}</p>
      </div>
      <Link
        href={SELL_TO_MERCHANTS}
        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0F4A31] px-4 text-sm font-bold text-white transition-colors hover:bg-[#145C3C]"
      >
        {t("cta")}
        <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden />
      </Link>
    </div>
  );
}
