import { getFormatter } from "next-intl/server";

import { supportTicketHref } from "@/constants/support";
import { Link } from "@/i18n/navigation";
import type { SupportTicket } from "@/types/support";
import TicketStatusBadge from "./status-badge";

// Subject, "DH-000001 · Category · date" and the status; opens the ticket
export default async function TicketRow({ ticket }: { ticket: SupportTicket }) {
  const format = await getFormatter();

  return (
    <li>
      <Link
        href={supportTicketHref(ticket.id)}
        className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-[#faf7f1] md:px-5"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">{ticket.subject}</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            <span dir="ltr">{ticket.reference}</span> · {ticket.category_label} ·{" "}
            <time dateTime={ticket.last_message_at}>
              {format.dateTime(new Date(ticket.last_message_at), { dateStyle: "long" })}
            </time>
          </p>
        </div>
        <TicketStatusBadge status={ticket.status} label={ticket.status_label} />
      </Link>
    </li>
  );
}
