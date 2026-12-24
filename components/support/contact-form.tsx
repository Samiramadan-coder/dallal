"use client";

import { useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";

import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { supportTicketHref } from "@/constants/support";
import { useRouter } from "@/i18n/navigation";
import type { FieldErrors } from "@/lib/api/errors";
import { openTicket } from "@/lib/support-actions";
import { cn } from "@/lib/utils";
import { useAuthGate, useResumeAction } from "@/providers/auth-gate";
import { useUser } from "@/providers/user-data";
import { SUPPORT_CATEGORIES, type SupportCategory } from "@/types/support";
import ContactField, { contactControlClass } from "./contact-field";
import ContactSelect from "./contact-select";

const PERSONAL = "personal";

// Opens a support ticket. Any signed-in user can write (no ID needed: ID
// problems are a reason to write); a guest signs in first, then it sends
export default function ContactForm() {
  const t = useTranslations("Support.contact");
  const { user } = useUser();
  const { requireAuth } = useAuthGate();
  const router = useRouter();
  // Opened from a report or an invoice (supportAboutHref): filled in for it
  const params = useSearchParams();
  const topic = params.get("ticket");
  const [category, setCategory] = useState<string>(
    SUPPORT_CATEGORIES.includes(topic as SupportCategory) ? topic! : "",
  );
  const [related, setRelated] = useState(() => {
    const id = Number(params.get("related"));
    return Number.isInteger(id) && id > 0 ? id : null;
  });
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [store, setStore] = useState(params.get("store") ?? PERSONAL);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [sending, startSending] = useTransition();
  const stores = user?.stores ?? [];
  // Only a store the user is in; anything else writes for themselves
  const storeId = stores.some((s) => String(s.id) === store) ? Number(store) : undefined;

  function send() {
    startSending(async () => {
      const result = await openTicket({
        category,
        subject: subject.trim(),
        message: message.trim(),
        storeId,
        relatedId: related ?? undefined,
      });
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        setError(
          result.code === "too_many_tickets"
            ? t("errors.too_many_tickets")
            : result.fieldErrors
              ? null
              : result.message,
        );
        return;
      }
      const id = result.data.ticket.id;
      toast.success(result.data.message ?? t("sent"), {
        action: { label: t("viewTicket"), onClick: () => router.push(supportTicketHref(id)) },
      });
      setCategory("");
      setSubject("");
      setMessage("");
      setStore(PERSONAL);
      setRelated(null);
      setErrors({});
      setError(null);
      // My tickets shows the new one
      router.refresh();
    });
  }

  // Signed in from the gate: the form kept its text, so send it now
  useResumeAction((action) => action.type === "contact-support", send);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!category || !subject.trim() || !message.trim()) {
      setError(t("errors.required"));
      return;
    }
    setError(null);
    requireAuth({ type: "contact-support" }, send, "signIn");
  }

  const a11y = (field: string) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `support-${field}-error` : undefined,
  });

  return (
    <form
      onSubmit={submit}
      noValidate
      className="flex flex-col gap-4 rounded-2xl border border-[#e8e1d3] bg-white p-5 md:p-6"
    >
      <ContactField id="support-category" label={t("topic")} error={errors.category}>
        <ContactSelect
          id="support-category"
          value={category}
          onChange={setCategory}
          placeholder={t("topicPlaceholder")}
          invalid={Boolean(errors.category)}
          options={SUPPORT_CATEGORIES.map((value) => ({ value, label: t(`categories.${value}`) }))}
        />
        {related && (
          <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {t("related", { id: related })}
            <button type="button" onClick={() => setRelated(null)} className="font-semibold text-[#1B6B4A] hover:underline">
              {t("unlink")}
            </button>
          </p>
        )}
      </ContactField>

      {stores.length > 0 && (
        <ContactField id="support-store_id" label={t("store")} error={errors.store_id}>
          <ContactSelect
            id="support-store_id"
            value={storeId ? store : PERSONAL}
            onChange={setStore}
            invalid={Boolean(errors.store_id)}
            options={[
              { value: PERSONAL, label: t("storePersonal") },
              ...stores.map((s) => ({ value: String(s.id), label: s.name })),
            ]}
          />
          <p className="mt-1.5 text-xs text-muted-foreground">{t("storeHint")}</p>
        </ContactField>
      )}

      <ContactField id="support-subject" label={t("subject")} error={errors.subject}>
        <Input
          id="support-subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={t("subjectPlaceholder")}
          className={cn(contactControlClass, "h-12")}
          {...a11y("subject")}
        />
      </ContactField>

      <ContactField id="support-message" label={t("message")} error={errors.message}>
        <Textarea
          id="support-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t("messagePlaceholder")}
          rows={5}
          className={cn(contactControlClass, "min-h-32 py-3")}
          {...a11y("message")}
        />
      </ContactField>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="inline-flex h-11 w-fit cursor-pointer items-center gap-2 rounded-full bg-[#0F4A31] px-6 text-sm font-bold text-white hover:opacity-90 disabled:opacity-60"
      >
        {sending && <Spinner className="size-3.5" />}
        {t("send")}
      </button>
    </form>
  );
}
