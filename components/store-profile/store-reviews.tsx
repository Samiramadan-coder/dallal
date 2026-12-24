import { ShieldCheck } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import ReviewCard from "@/components/dashboard/reviews/review-card";
import { Stagger } from "@/components/motion/stagger";
import Stars from "@/components/reviews/stars";
import type { Review } from "@/types/review";
import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import type { StoreReviewsSummary } from "@/types/store-page";

const AXES = ["accuracy", "response", "fair_price"] as const;

// The reviews summary from the store API (average, count and the three
// axes), then the newest reviews from GET /stores/{id}/reviews, read-only
export default async function StoreReviews({
  reviews,
  list = [],
  storeName,
}: {
  reviews: StoreReviewsSummary;
  list?: Review[];
  storeName: string;
}) {
  const [locale, t] = await Promise.all([
    getLocale(),
    getTranslations("StoreProfile.reviews"),
  ]);
  const decimal = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const axes = AXES.flatMap((key) => {
    const value = reviews.axes[key];
    return value === null ? [] : [{ key, value }];
  });

  return (
    <div>
      <p className="-mt-2 flex items-center gap-1.5 text-sm text-[#4A4840]">
        <ShieldCheck className="size-4 text-[#1B6B4A]" />
        {t("confirmedOnly")}
      </p>

      {reviews.count === 0 || reviews.average === null ? (
        <p className="mt-5 text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="mt-5 grid gap-6 md:grid-cols-[auto_1fr]">
          <div>
            <p className={cn(headingFont(locale), "text-5xl font-bold text-foreground")}>
              {decimal.format(reviews.average)}
            </p>
            <Stars value={reviews.average} className="mt-1" />
            <span className="sr-only">{t("rated", { rating: reviews.average })}</span>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("count", { count: reviews.count })}
            </p>
          </div>

          {axes.length > 0 && (
            <dl aria-label={t("subScores")} className="flex max-w-md flex-col gap-2.5">
              {axes.map(({ key, value }) => (
                <div key={key} className="text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[#4A4840]">{t(key)}</dt>
                    <dd className="font-bold text-foreground">{decimal.format(value)}</dd>
                  </div>
                  <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-[#EDF1EE]">
                    <span
                      className="block h-full rounded-full bg-[#1B6B4A]"
                      style={{ width: `${(value / 5) * 100}%` }}
                    />
                  </span>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}

      {list.length > 0 && (
        <Stagger className="mt-6 flex flex-col gap-3">
          {list.map((review) => (
            <ReviewCard key={review.id} review={review} storeName={storeName} canReply={false} now={new Date()} />
          ))}
        </Stagger>
      )}
    </div>
  );
}
