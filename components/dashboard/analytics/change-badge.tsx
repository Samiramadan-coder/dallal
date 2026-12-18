import { getFormatter, getTranslations } from "next-intl/server";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

import { cn } from "@/lib/utils";

// The change against the previous period. null: nothing before to compare
// with (the API sends null when the previous is 0)
export default async function ChangeBadge({ percent }: { percent: number | null }) {
  const [t, format] = await Promise.all([getTranslations("Dashboard.analytics"), getFormatter()]);

  if (percent === null) {
    return <p className="text-xs text-muted-foreground">{t("noPrevious")}</p>;
  }

  const Icon = percent > 0 ? ArrowUpRight : percent < 0 ? ArrowDownRight : Minus;
  return (
    <p className="flex items-center gap-1 text-xs text-muted-foreground">
      <span
        className={cn(
          "inline-flex items-center gap-0.5 font-bold tabular-nums",
          percent > 0 ? "text-[#1B6B4A]" : percent < 0 ? "text-[#B3261E]" : "text-foreground",
        )}
        dir="ltr"
      >
        <Icon className="size-3.5" aria-hidden />
        {format.number(percent / 100, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" })}
      </span>
      {t("change")}
    </p>
  );
}
