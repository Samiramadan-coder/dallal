import { getTranslations } from "next-intl/server";

import TabHighlight from "@/components/motion/tab-highlight";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { ANALYTICS_RANGES, DEFAULT_RANGE, type AnalyticsRange } from "@/types/analytics";

const BASE = "/dashboard/analytics";

// Only sets ?range= in the URL: the API counts the period
export default async function RangeTabs({ current }: { current: AnalyticsRange }) {
  const t = await getTranslations("Dashboard.analytics.range");

  return (
    <nav aria-label={t("label")} className="flex gap-1 overflow-x-auto scrollbar-none rounded-xl border border-[#e2d9c6] bg-white p-1 sm:w-fit sm:flex-wrap sm:overflow-visible">
      {ANALYTICS_RANGES.map((range) => (
        <Link
          key={range}
          href={range === DEFAULT_RANGE ? BASE : `${BASE}?range=${range}`}
          aria-current={current === range ? "page" : undefined}
          className={cn(
            "relative shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold",
            current === range ? "text-white" : "text-muted-foreground hover:bg-[#f4f8f6] hover:text-foreground",
          )}
        >
          {current === range && <TabHighlight group="analytics-range" />}
          <span className="relative">{t(range)}</span>
        </Link>
      ))}
    </nav>
  );
}
