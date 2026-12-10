import { ShieldCheck, Star } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import type { StoreReviewsSummary } from "@/types/store-page";

const STARS = [1, 2, 3, 4, 5];
const AXES = ["accuracy", "response", "fair_price"] as const;

function Stars({ value }: { value: number }) {
  return (
    <span className="mt-1 inline-flex gap-0.5" aria-hidden>
      {STARS.map((s) => (
        <Star
          key={s}
          className={cn(
            "size-3.5",
            s <= Math.round(value) ? "fill-primary text-primary" : "text-[#D8D2C2]",
          )}
        />
      ))}
    </span>
  );
}

// The reviews summary from the store API: average, count and the three
// axes. The reviews themselves come with the reviews API (DH-95)
export default async function StoreReviews({
  reviews,
}: {
  reviews: StoreReviewsSummary;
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
            <Stars value={reviews.average} />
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
    </div>
  );
}
