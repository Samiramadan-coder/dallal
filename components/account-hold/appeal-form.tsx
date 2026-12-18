"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";

import { contactControlClass } from "@/components/support/contact-field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "@/i18n/navigation";
import { openAppeal } from "@/lib/appeal-actions";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const MIN_LENGTH = 10;

// The short appeal form: the category is fixed (appeal), only the message
// is asked. Sent, the page shows the ticket and its replies
export default function AppealForm({ again = false }: { again?: boolean }) {
  const t = useTranslations("Auth.Hold.appeal");
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, startSending] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const text = message.trim();
    if (text.length < MIN_LENGTH) {
      setError(t("tooShort", { min: MIN_LENGTH }));
      return;
    }
    setError(null);

    startSending(async () => {
      const result = await openAppeal(text);
      if (!result.ok) {
        setError(result.fieldErrors?.message ?? result.message);
        // The page then asks to sign in again
        if (result.code === "expired") router.refresh();
        return;
      }
      toast.success(result.data.message ?? t("sent"));
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={submit}
      aria-labelledby="appeal-form-title"
      className="flex flex-col gap-4 rounded-2xl border border-[#efe8db] bg-white p-4 md:p-5"
    >
      <div>
        <h2 id="appeal-form-title" className="text-lg font-bold text-foreground">
          {t(again ? "againTitle" : "title")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("intro")}</p>
      </div>

      <p className="text-sm">
        <span className="font-semibold text-foreground">{t("category")}</span>{" "}
        <span className="rounded-full bg-[#f3ede1] px-2.5 py-0.5 text-xs font-semibold text-[#4A4840]">
          {t("categoryValue")}
        </span>
      </p>

      <div>
        <label htmlFor="appeal-message" className="mb-1.5 block text-sm font-semibold text-foreground">
          {t("message")}
        </label>
        <Textarea
          id="appeal-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t("placeholder")}
          rows={6}
          maxLength={5000}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "appeal-message-error" : undefined}
          className={cn(contactControlClass, "min-h-36 py-3")}
        />
        {error && (
          <p id="appeal-message-error" role="alert" className="mt-1.5 text-xs text-destructive">
            {error}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={sending}
        className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F4A31] px-5 text-sm font-bold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {sending && <Spinner className="size-3.5" />}
        {t("submit")}
      </button>
    </form>
  );
}
