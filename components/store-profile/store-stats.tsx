import { Star } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import type { StoreReviewsSummary, StoreTrust } from "@/types/store-page";

import { sectionCard } from "./section";
import { FollowersCount } from "./store-follow";

// The trust numbers under the header. A number the API can't measure yet
// (too few chats or offers) shows a dash, never a made-up value
export default async function StoreStats({
  trust,
  reviews,
}: {
  trust: StoreTrust;
  reviews: StoreReviewsSummary;
}) {
  const [locale, t] = await Promise.all([
    getLocale(),
    getTranslations("StoreProfile.stats"),
  ]);
  const font = headingFont(locale);
  const number = new Intl.NumberFormat(locale);
  const decimal = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const percent = (value: number | null) =>
    value === null ? "—" : `${number.format(Math.round(value))}%`;

  const stats = [
    {
      label: t("rating"),
      value:
        reviews.average === null ? (
          "—"
        ) : (
          <span className="inline-flex items-center gap-1.5">
            <Star className="size-4 fill-primary text-primary" />
            {decimal.format(reviews.average)}
          </span>
        ),
      hint: reviews.count > 0 ? t("reviews", { count: reviews.count }) : t("noReviews"),
    },
    {
      label: t("responseRate"),
      value: percent(trust.response_rate),
      hint:
        trust.response_time_avg_minutes === null
          ? null
          : t("replies", { minutes: Math.round(trust.response_time_avg_minutes) }),
    },
    {
      label: t("offersKept"),
      value: percent(trust.offer_commitment_rate),
      hint: t("offersKeptHint"),
    },
    { label: t("itemsSold"), value: number.format(trust.sold_count), hint: null },
    // Follows the Follow button (StoreFollowProvider)
    { label: t("followers"), value: <FollowersCount />, hint: null },
  ];

  return (
    <dl
      className={cn(
        sectionCard,
        "grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-5",
      )}
    >
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-xl bg-[#F8F4EA] p-3">
          <dt className="text-xs text-[#4A4840]">{stat.label}</dt>
          <dd className={cn(font, "mt-1 text-xl font-bold")}>{stat.value}</dd>
          {stat.hint && (
            <dd className="mt-0.5 text-[11px] text-muted-foreground">{stat.hint}</dd>
          )}
        </div>
      ))}
    </dl>
  );
}
