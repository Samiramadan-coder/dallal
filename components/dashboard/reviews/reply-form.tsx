"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";

import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "@/i18n/navigation";
import { replyToReview } from "@/lib/review-actions";
import { toast } from "@/lib/toast";

const MAX_TEXT = 1000;

// The store's one reply to a review. It is public and can't be changed after
export default function ReplyForm({ reviewId }: { reviewId: number }) {
  const t = useTranslations("Reviews.dashboard.reply");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await replyToReview(reviewId, text);
      if (result.ok) {
        toast.success(result.data.message ?? t("sent"));
        setOpen(false);
      } else if (result.code === "already_replied") {
        // Someone else in the team answered meanwhile: show their reply
        toast.error(result.message);
      } else {
        setError(Object.values(result.fieldErrors ?? {})[0] ?? result.message);
        return;
      }
      router.refresh();
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 h-9 cursor-pointer rounded-lg border border-[#d5e2dc] bg-white px-4 text-sm font-bold text-foreground hover:bg-[#f4f8f6]"
      >
        {t("button")}
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="mt-3 flex flex-col gap-3">
      <Textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={MAX_TEXT}
        rows={3}
        disabled={pending}
        autoFocus
        className="border-[#d5e2dc]"
        aria-label={t("label")}
        placeholder={t("placeholder")}
      />
      <p className="text-xs text-muted-foreground">{t("once")}</p>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          disabled={pending}
          className="h-10 cursor-pointer rounded-xl px-4 text-sm font-bold text-muted-foreground hover:text-foreground disabled:opacity-50"
        >
          {t("cancel")}
        </button>
        <button
          type="submit"
          disabled={!text.trim() || pending}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#1B6B4A] px-5 text-sm font-bold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending && <Spinner className="size-3.5" />}
          {t("send")}
        </button>
      </div>
    </form>
  );
}
