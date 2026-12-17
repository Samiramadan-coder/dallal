"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { useTranslations } from "next-intl";

import { clearReviewPrompt, hasReviewPrompt } from "@/lib/review-prompt";
import ReviewDialog from "./review-dialog";

// The rating step of a completed deal. It opens by itself right after the
// user confirms the deal (see lib/review-prompt.ts), and stays as a button for
// whoever comes back later
export default function ReviewDealButton({ dealId, title }: { dealId: number; title: string }) {
  const t = useTranslations("Reviews");
  // The prompt lives in the browser only. This component mounts on the client
  // after the confirm's reload, so it is there when it reads it; on a hard
  // load the server and the client both read nothing, so they agree
  const [open, setOpen] = useState(() => hasReviewPrompt(dealId));

  // Taken: a later visit to the page doesn't open it again
  useEffect(() => {
    clearReviewPrompt(dealId);
  }, [dealId]);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d5e2dc] px-4 py-3">
      <p className="text-sm font-bold text-foreground">{title}</p>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#1B6B4A] px-5 text-sm font-bold text-white hover:opacity-90"
      >
        <Star className="size-4" aria-hidden />
        {t("rateDeal")}
      </button>
      <ReviewDialog dealId={dealId} title={title} open={open} onOpenChange={setOpen} />
    </div>
  );
}
