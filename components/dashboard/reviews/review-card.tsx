import { CornerDownRight } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { cardClass } from "@/components/account/profile/styles";
import { StaggerItem } from "@/components/motion/stagger";
import Stars from "@/components/reviews/stars";
import type { Review } from "@/types/review";
import ReplyForm from "./reply-form";

// One review of the store: who, how many stars, what they wrote, and the
// store's reply (or the button to write it)
export default async function ReviewCard({
  review,
  storeName,
  canReply,
  now,
}: {
  review: Review;
  storeName: string;
  // Viewers only read
  canReply: boolean;
  now: Date;
}) {
  const [t, format] = await Promise.all([getTranslations("Reviews.dashboard"), getFormatter()]);

  return (
    <StaggerItem className={cardClass}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-foreground">{review.reviewer.name}</p>
          <Stars value={review.rating} className="mt-1" starClassName="size-4" />
          <span className="sr-only">{t("rated", { rating: format.number(review.rating) })}</span>
        </div>
        <time dateTime={review.created_at} className="shrink-0 text-xs text-muted-foreground">
          {format.relativeTime(new Date(review.created_at), now)}
        </time>
      </div>

      {review.text && <p className="mt-3 text-sm text-foreground">{review.text}</p>}

      {review.reply ? (
        <div className="mt-4 flex gap-2 rounded-xl bg-[#f6f2ea] px-4 py-3 text-sm">
          <CornerDownRight className="mt-0.5 size-4 shrink-0 text-muted-foreground rtl:-scale-x-100" aria-hidden />
          <div>
            <p className="text-xs text-muted-foreground">{t("repliedBy", { store: storeName })}</p>
            <p className="mt-1 text-foreground">{review.reply.text}</p>
          </div>
        </div>
      ) : (
        canReply && <ReplyForm reviewId={review.id} />
      )}
    </StaggerItem>
  );
}
