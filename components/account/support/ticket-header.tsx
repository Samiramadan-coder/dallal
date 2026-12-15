import { ArrowLeft } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import TicketStatusBadge from "@/components/support/status-badge";
import { SUPPORT_TICKETS_HREF } from "@/constants/support";
import { Link } from "@/i18n/navigation";
import type { SupportTicket } from "@/types/support";

export default async function TicketHeader({ ticket }: { ticket: SupportTicket }) {
  const [t, format] = await Promise.all([getTranslations("Support.ticket"), getFormatter()]);
  const date = (value: string) => format.dateTime(new Date(value), { dateStyle: "medium" });

  return (
    <header className="mb-6">
      <Link
        href={SUPPORT_TICKETS_HREF}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B6B4A] hover:underline"
      >
        <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
        {t("back")}
      </Link>

      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <TicketStatusBadge status={ticket.status} label={ticket.status_label} />
        <span dir="ltr">{ticket.reference}</span>
        <span aria-hidden>·</span>
        <span>{ticket.category_label}</span>
        {ticket.priority !== "normal" && (
          <>
            <span aria-hidden>·</span>
            <span className="font-semibold text-[#8B6914]">{t("priority", { label: ticket.priority_label })}</span>
          </>
        )}
      </div>

      <h1 className="mt-2 text-2xl font-bold leading-tight text-foreground break-words md:text-3xl ltr:font-playfair">
        {ticket.subject}
      </h1>

      <p className="mt-1.5 text-sm text-muted-foreground">
        {ticket.closed_at
          ? t("closedOn", { date: date(ticket.closed_at) })
          : ticket.reply_due_at
            ? t("replyDue", {
                date: format.dateTime(new Date(ticket.reply_due_at), { dateStyle: "medium", timeStyle: "short" }),
              })
            : t("openedOn", { date: date(ticket.created_at) })}
      </p>
    </header>
  );
}
