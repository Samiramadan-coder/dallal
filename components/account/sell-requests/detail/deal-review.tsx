"use client";

import { useState, useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "@/i18n/navigation";
import { reviewDeal } from "@/lib/deal-actions";
import StarRating from "./star-rating";

const AXES = ["accuracy", "response", "fair_price"] as const;
type Axis = (typeof AXES)[number];
const MAX_TEXT = 1000;

// Rating the store once the deal is completed. The deal doesn't say whether
// it was reviewed already: an already_reviewed answer shows the thanks too
export default function DealReview({ dealId }: { dealId: number }) {
  const t = useTranslations("Account.sellRequests.deal.review");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [scores, setScores] = useState<Record<Axis, number>>({ accuracy: 0, response: 0, fair_price: 0 });
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);
  const ready = AXES.every((key) => scores[key] > 0);

  if (done) {
    return (
      <p className="mt-4 flex items-center gap-2 rounded-xl bg-[#f4f8f6] px-4 py-3 text-sm font-bold text-[#0F4A31]">
        <CheckCircle2 className="size-4" aria-hidden />
        {t("done")}
      </p>
    );
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!ready) return;
    startTransition(async () => {
      const result = await reviewDeal(dealId, { ...scores, text });
      if (result.ok) {
        if (result.data.message) toast.success(result.data.message);
        setDone(true);
      } else if (result.code === "already_reviewed") {
        setDone(true);
      } else {
        toast.error(result.message);
      }
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="mt-4 flex flex-col gap-3 rounded-xl border border-[#d5e2dc] px-4 py-4">
      <h3 className="text-sm font-bold text-foreground">{t("title")}</h3>
      {AXES.map((key) => (
        <StarRating
          key={key}
          name={`review-${dealId}-${key}`}
          label={t(key)}
          value={scores[key]}
          onChange={(value) => setScores((prev) => ({ ...prev, [key]: value }))}
          disabled={pending}
        />
      ))}
      <label className="flex flex-col gap-1.5 text-sm text-foreground">
        {t("text")}
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={MAX_TEXT}
          rows={3}
          disabled={pending}
          placeholder={t("placeholder")}
          className="resize-none rounded-xl border border-[#dbe7e1] bg-white px-4 py-3 text-sm placeholder:text-[#a9a99f] focus-visible:border-[#1B6B4A] focus-visible:outline-none"
        />
      </label>
      <button
        type="submit"
        disabled={!ready || pending}
        className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 self-end rounded-xl bg-[#1B6B4A] px-6 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending && <Spinner className="size-3.5" />}
        {t("submit")}
      </button>
    </form>
  );
}
