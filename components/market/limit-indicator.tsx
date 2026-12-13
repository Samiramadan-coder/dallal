import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import type { MarketLimit } from "@/types/market";

// How many of the individual's active market listings are used (e.g. 2/3).
// Listings waiting for review count too
export default function LimitIndicator({
  limit: { active, max },
  className,
}: {
  limit: MarketLimit;
  className?: string;
}) {
  const t = useTranslations("Market.limit");
  const full = active >= max;

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm",
        full ? "border-[#efe2bf] bg-[#fdf8ea] text-[#6B5418]" : "border-[#E8E1D0] bg-white text-foreground",
        className,
      )}
    >
      <div>
        <p className="font-bold">{t("used", { active, max })}</p>
        {full && (
          <p className="mt-0.5 text-xs">
            {t("full")}{" "}
            <Link href="/account/listings" className="font-bold underline">
              {t("manage")}
            </Link>
          </p>
        )}
      </div>
      <div aria-hidden className="flex gap-1.5">
        {Array.from({ length: max }, (_, i) => (
          <span
            key={i}
            className={cn("h-2 w-8 rounded-full", i < active ? "bg-[#1B6B4A]" : "bg-[#e6dfcd]")}
          />
        ))}
      </div>
    </div>
  );
}
