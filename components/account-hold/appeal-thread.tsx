import { getTranslations } from "next-intl/server";

import MessageThread from "@/components/account/support/message-thread";
import ReplyForm from "@/components/account/support/reply-form";
import TicketStatusBadge from "@/components/support/status-badge";
import { replyToAppeal } from "@/lib/appeal-actions";
import type { SupportTicket } from "@/types/support";

// The appeal ticket with support's replies; it takes replies until closed
export default async function AppealThread({ ticket }: { ticket: SupportTicket }) {
  const t = await getTranslations("Auth.Hold.appeal");
  const closed = ticket.status === "closed";

  return (
    <section aria-labelledby="appeal-title" className="flex flex-col gap-5">
      <header>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <TicketStatusBadge status={ticket.status} label={ticket.status_label} />
          <span dir="ltr">{ticket.reference}</span>
        </div>
        <h2 id="appeal-title" className="mt-2 text-xl font-bold text-foreground">
          {ticket.subject}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t(closed ? "closedNote" : "waitingNote")}
        </p>
      </header>

      <MessageThread messages={ticket.messages ?? []} />

      {!closed && <ReplyForm ticketId={ticket.id} send={replyToAppeal} />}
    </section>
  );
}
