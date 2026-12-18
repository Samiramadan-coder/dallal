import { getFormatter, getLocale, getTranslations } from "next-intl/server";

import { cardClass } from "@/components/account/profile/styles";
import Stars from "@/components/reviews/stars";
import { headingFont } from "@/constants/marketplace";
import { cn } from "@/lib/utils";
import type { ReviewsSummary } from "@/types/review";

const AXES = ["accuracy", "response", "fair_price"] as const;
const STAR_ROWS = ["5", "4", "3", "2", "1"] as const;

function Bar({ label, value, share }: { label: string; value: string; share: number }) {
  return (
    <div className="text-xs">
      <div className="flex justify-between">
        <dt className="text-[#4A4840]">{label}</dt>
        <dd className="font-bold text-foreground">{value}</dd>
      </div>
      <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-[#EDF1EE]">
        <span className="block h-full rounded-full bg-[#1B6B4A]" style={{ width: `${share * 100}%` }} />
      </span>
    </div>
  );
}

// The store's average, how it splits by axis (accuracy, response, price) and
// how many reviews gave each star. Only called with at least one review
export default async function RatingSummary({ summary }: { summary: ReviewsSummary }) {
  const [locale, format, t] = await Promise.all([getLocale(), getFormatter(), getTranslations("Reviews")]);
  const decimal = (value: number) => format.number(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const average = summary.average ?? 0;
  const axes = AXES.flatMap((key) => {
    const value = summary.axes[key];
    return value === null ? [] : [{ key, value }];
  });

  return (
    <section aria-label={t("dashboard.summary")} className={cn(cardClass, "mb-5 grid gap-6 md:grid-cols-[auto_1fr_1fr]")}>
      <div>
        <p className={cn(headingFont(locale), "text-5xl font-bold text-foreground")}>{decimal(average)}</p>
        <Stars value={average} className="mt-1" starClassName="size-4" />
        <span className="sr-only">{t("dashboard.rated", { rating: decimal(average) })}</span>
        <p className="mt-1 text-sm text-muted-foreground">{t("dashboard.average", { count: summary.count })}</p>
      </div>

      <dl aria-label={t("dashboard.byAxis")} className="flex flex-col gap-2.5">
        {axes.map(({ key, value }) => (
          <Bar key={key} label={t(`axes.${key}`)} value={decimal(value)} share={value / 5} />
        ))}
      </dl>

      <dl aria-label={t("dashboard.byStar")} className="flex flex-col gap-2.5">
        {STAR_ROWS.map((star) => (
          <Bar
            key={star}
            label={t("dashboard.stars", { count: Number(star) })}
            value={format.number(summary.stars[star])}
            share={summary.count > 0 ? summary.stars[star] / summary.count : 0}
          />
        ))}
      </dl>
    </section>
  );
}
