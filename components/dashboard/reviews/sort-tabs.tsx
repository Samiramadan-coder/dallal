import { getTranslations } from "next-intl/server";

import TabHighlight from "@/components/motion/tab-highlight";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { REVIEW_SORTS, type ReviewSort } from "@/types/review";

const BASE_PATH = "/dashboard/reviews";
const DEFAULT_SORT: ReviewSort = "newest";

// Only sets ?sort= in the URL: the API does the sorting. The default order
// has no param
export default async function ReviewSortTabs({ current = DEFAULT_SORT }: { current?: ReviewSort }) {
  const t = await getTranslations("Reviews.dashboard.sort");

  return (
    <nav aria-label={t("label")} className="mb-5 flex flex-wrap gap-1 rounded-xl border border-[#e2d9c6] bg-white p-1 sm:w-fit">
      {REVIEW_SORTS.map((sort) => (
        <Link
          key={sort}
          href={sort === DEFAULT_SORT ? BASE_PATH : `${BASE_PATH}?sort=${sort}`}
          aria-current={current === sort ? "page" : undefined}
          className={cn(
            "relative rounded-lg px-3 py-1.5 text-xs font-bold",
            current === sort ? "text-white" : "text-muted-foreground hover:bg-[#f4f8f6] hover:text-foreground",
          )}
        >
          {current === sort && <TabHighlight group="review-sort-tabs" />}
          <span className="relative">{t(sort)}</span>
        </Link>
      ))}
    </nav>
  );
}
