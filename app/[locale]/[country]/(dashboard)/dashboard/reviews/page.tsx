import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import AccountPageHeader from "@/components/account/page-header";
import RatingSummary from "@/components/dashboard/reviews/rating-summary";
import ReviewCard from "@/components/dashboard/reviews/review-card";
import ReviewSortTabs from "@/components/dashboard/reviews/sort-tabs";
import Reveal from "@/components/motion/reveal";
import { Stagger } from "@/components/motion/stagger";
import Pagination from "@/components/reusable/pagination";
import { getStoreReviews } from "@/lib/api/reviews";
import { requireStore } from "@/lib/store-session";
import { hasRole, LISTING_EDITORS } from "@/types/my-store";
import { REVIEW_SORTS } from "@/types/review";

type Props = { searchParams: Promise<{ page?: string; sort?: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard.pages.reviews");
  return { title: t("title") };
}

// /dashboard/reviews: what buyers (and people who sold gold to the store)
// say after a confirmed deal. The store answers each review once
export default async function Page({ searchParams }: Props) {
  const [{ store }, params] = await Promise.all([requireStore(), searchParams]);
  const page = Number(params.page);
  const sort = REVIEW_SORTS.find((item) => item === params.sort);
  const [tp, t, reviews] = await Promise.all([
    getTranslations("Dashboard.pages.reviews"),
    getTranslations("Reviews.dashboard"),
    getStoreReviews(store.id, { sort, page: Number.isInteger(page) && page > 1 ? page : undefined }),
  ]);
  // Viewers only read; the API checks it again
  const canReply = hasRole(store.role, LISTING_EDITORS);
  const now = new Date();

  return (
    <div>
      <Reveal onMount>
        <AccountPageHeader eyebrow={store.name} title={tp("title")} description={tp("description")} />
      </Reveal>

      {!reviews ? (
        // The API has no reviews page for a store buyers can't see
        <AccountLoadError message={t(store.status === "active" ? "loadError" : "storeHidden")} />
      ) : reviews.summary.count === 0 ? (
        <Reveal
          onMount
          delay={0.08}
          className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center text-sm text-muted-foreground"
        >
          {t("empty")}
        </Reveal>
      ) : (
        <>
          <Reveal onMount delay={0.05}>
            <RatingSummary summary={reviews.summary} />
          </Reveal>
          <Reveal onMount delay={0.08}>
            <ReviewSortTabs current={sort} />
          </Reveal>
          {/* A new sort cascades its own list in */}
          <Stagger key={sort ?? "newest"} className="flex flex-col gap-3">
            {reviews.data.map((review) => (
              <ReviewCard key={review.id} review={review} storeName={store.name} canReply={canReply} now={now} />
            ))}
          </Stagger>
          <Pagination page={reviews.meta.current_page} lastPage={reviews.meta.last_page} />
        </>
      )}
    </div>
  );
}
