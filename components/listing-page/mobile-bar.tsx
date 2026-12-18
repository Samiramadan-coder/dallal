"use client";

import { useLocale, useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";

// Phones: the price with Offer and Chat stay in reach at the bottom
export default function MobileBar({
  price,
  onOffer,
  onChat,
}: {
  price: string;
  onOffer: () => void;
  onChat: () => void;
}) {
  const t = useTranslations("ListingPage.actions");
  const locale = useLocale();

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E8E1D0] bg-[#FDFBF6] px-4 py-3 shadow-[0_-6px_20px_rgba(7,30,20,0.08)] lg:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8678]">{t("price")}</p>
          <p className={cn(headingFont(locale), "truncate text-lg font-bold leading-tight rtl:text-right")} dir="ltr">
            {price}
          </p>
        </div>
        <button type="button" onClick={onOffer} className="h-11 cursor-pointer rounded-xl bg-[#C9A445] px-4 text-sm font-bold text-[#071E14]">
          {t("offerShort")}
        </button>
        <button type="button" onClick={onChat} className="h-11 cursor-pointer rounded-xl bg-[#1B6B4A] px-5 text-sm font-bold text-[#FAF6EF]">
          {t("chatShort")}
        </button>
      </div>
    </div>
  );
}
