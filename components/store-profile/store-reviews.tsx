"use client";

import { cn } from "@/lib/utils";
import { parseAsInteger, useQueryState } from "nuqs";
import { useLocale, useTranslations } from "next-intl";
import { headingFont } from "@/constants/marketplace";
import { ShieldCheck, Star } from "lucide-react";
import type { StoreDetails, StoreReview } from "@/constants/store-details";

const STARS = [5, 4, 3, 2, 1];

function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex gap-0.5", className)} aria-hidden>
      {STARS.map((s) => (
        <Star
          key={s}
          className={cn(
            "size-3.5",
            6 - s <= Math.round(value)
              ? "fill-primary text-primary"
              : "text-[#D8D2C2]",
          )}
        />
      ))}
    </span>
  );
}

export default function StoreReviews({
  storeName,
  rating,
  total,
  distribution,
  subScores,
  reviews,
}: {
  storeName: string;
  rating: number;
  total: number;
  distribution: StoreDetails["distribution"];
  subScores: StoreDetails["subScores"];
  reviews: StoreReview[];
}) {
  const locale = useLocale();
  const lang = locale === "ar" ? "ar" : "en";
  const t = useTranslations("StoreProfile.reviews");
  // Only writes the URL; the reviews API will return the matching reviews
  const [stars, setStars] = useQueryState(
    "stars",
    parseAsInteger.withOptions({ history: "push", scroll: false }),
  );
  const date = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    // Dates are calendar days: same on the server and in any browser
    timeZone: "UTC",
  });

  const chip = (active: boolean, empty = false) =>
    cn(
      "rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors",
      active
        ? "bg-[#1B6B4A] text-white"
        : "bg-[#F5EFE0] text-foreground hover:bg-[#EDE4CF]",
      empty && "opacity-50",
    );

  return (
    <div>
      <p className="-mt-2 flex items-center gap-1.5 text-sm text-[#4A4840]">
        <ShieldCheck className="size-4 text-[#1B6B4A]" />
        {t("confirmedOnly")}
      </p>

      <div className="mt-5 grid gap-6 md:grid-cols-[auto_1fr_1fr]">
        <div>
          <p className={cn(headingFont(locale), "text-5xl font-bold text-foreground")}>
            {rating}
          </p>
          <Stars value={rating} className="mt-1" />
          <p className="mt-1 text-sm text-muted-foreground">
            {t("count", { count: total })}
          </p>
        </div>

        <dl aria-label={t("distribution")} className="flex flex-col gap-1.5">
          {STARS.map((s, i) => (
            <div key={s} className="flex items-center gap-3 text-xs">
              <dt className="w-12 shrink-0 text-[#4A4840]">{t("star", { count: s })}</dt>
              <dd className="flex flex-1 items-center gap-3">
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EDF1EE]">
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: `${distribution[i]}%` }}
                  />
                </span>
                <span className="w-9 text-end text-[#4A4840]">{distribution[i]}%</span>
              </dd>
            </div>
          ))}
        </dl>

        <dl aria-label={t("subScores")} className="flex flex-col gap-2.5">
          {(["accuracy", "speed", "fairness"] as const).map((key) => (
            <div key={key} className="text-xs">
              <div className="flex justify-between">
                <dt className="text-[#4A4840]">{t(key)}</dt>
                <dd className="font-bold text-foreground">{subScores[key].toFixed(1)}</dd>
              </div>
              <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-[#EDF1EE]">
                <span
                  className="block h-full rounded-full bg-[#1B6B4A]"
                  style={{ width: `${(subScores[key] / 5) * 100}%` }}
                />
              </span>
            </div>
          ))}
        </dl>
      </div>

      <div role="group" aria-label={t("filter")} className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={stars === null}
          onClick={() => setStars(null)}
          className={chip(stars === null)}
        >
          {t("all", { count: reviews.length })}
        </button>
        {STARS.map((s) => {
          const count = reviews.filter((r) => r.rating === s).length;
          return (
            <button
              key={s}
              type="button"
              aria-pressed={stars === s}
              disabled={count === 0}
              onClick={() => setStars(s)}
              className={chip(stars === s, count === 0)}
            >
              {t("stars", { stars: s, count })}
            </button>
          );
        })}
      </div>

      <ul className="mt-4 divide-y divide-[rgba(27,107,74,0.1)]">
        {reviews.map((review) => (
          <li key={review.id} className="py-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <Stars value={review.rating} />
              <span className="sr-only">{t("rated", { rating: review.rating })}</span>
              <span className="text-sm font-semibold text-foreground">
                {review.author[lang]}
              </span>
              <time dateTime={review.date} className="text-xs text-muted-foreground">
                {date.format(new Date(review.date))}
              </time>
              <span className="inline-flex items-center gap-1 rounded-full bg-[rgba(27,107,74,0.08)] px-2 py-0.5 text-[11px] font-semibold text-[#1B6B4A]">
                <ShieldCheck className="size-3" />
                {t("confirmed")}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {t("bought", { item: review.bought[lang] })}
            </p>
            <p className="mt-2 text-sm text-[#2A2A22]">{review.body[lang]}</p>
            {review.reply && (
              <div className="mt-3 rounded-xl bg-[#F8F4EA] p-3.5">
                <p className="text-xs font-semibold text-[#1B6B4A]">
                  {t("reply", { name: storeName })}
                </p>
                <p className="mt-1 text-sm text-[#2A2A22]">{review.reply[lang]}</p>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
