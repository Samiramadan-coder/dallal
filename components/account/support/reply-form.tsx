"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";

import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { contactControlClass } from "@/components/support/contact-field";
import { useRouter } from "@/i18n/navigation";
import { replyToTicket } from "@/lib/support-actions";
import { cn } from "@/lib/utils";

// Writing in an open or answered ticket sends it back to support.
// `send`: the appeal of a suspended account writes with its support token
export default function ReplyForm({
  ticketId,
  send = replyToTicket,
}: {
  ticketId: number;
  send?: typeof replyToTicket;
}) {
  const t = useTranslations("Support.ticket");
  const router = useRouter();
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, startSending] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const text = body.trim();
    if (!text) return;
    setError(null);

    startSending(async () => {
      const result = await send(ticketId, text);
      if (!result.ok) {
        setError(
          result.code === "ticket_closed"
            ? t("errors.ticket_closed")
            : (result.fieldErrors?.body ?? result.message),
        );
        // The page shows the closed ticket (or, for an appeal, sign in again)
        if (result.code === "ticket_closed" || result.code === "expired") {
          router.refresh();
        }
        return;
      }
      toast.success(result.data.message ?? t("reply.sent"));
      setBody("");
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-[#efe8db] bg-white p-4 md:p-5">
      <label htmlFor="ticket-reply" className="mb-1.5 block text-sm font-semibold text-foreground">
        {t("reply.label")}
      </label>
      <Textarea
        id="ticket-reply"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={t("reply.placeholder")}
        rows={4}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "ticket-reply-error" : undefined}
        className={cn(contactControlClass, "min-h-28 py-3")}
      />
      {error && (
        <p id="ticket-reply-error" role="alert" className="mt-1.5 text-xs text-destructive">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={sending || !body.trim()}
        className="mt-3 inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#0F4A31] px-5 text-sm font-bold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {sending && <Spinner className="size-3.5" />}
        {t("reply.send")}
      </button>
    </form>
  );
}
