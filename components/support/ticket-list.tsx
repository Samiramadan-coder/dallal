import type { SupportTicket } from "@/types/support";
import TicketRow from "./ticket-row";

// Rows inside one white card, as on the support page
export default function TicketList({ tickets }: { tickets: SupportTicket[] }) {
  return (
    <ul className="divide-y divide-[#efe8db] overflow-hidden rounded-xl border border-[#e8e1d3] bg-white">
      {tickets.map((ticket) => (
        <TicketRow key={ticket.id} ticket={ticket} />
      ))}
    </ul>
  );
}
