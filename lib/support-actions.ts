"use server";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { toId, writeHeaders } from "@/lib/listing-mode";
import type { SupportTicket } from "@/types/support";

type TicketResponse = { message: string | null; data: SupportTicket };
type Sent = { message: string | null; ticket: SupportTicket };

// store_id: a store the user belongs to; its plan sets the priority.
// related_id: the listing, report or payment it is about.
// Refused with 422 too_many_tickets (5 not closed); 20 an hour
export async function openTicket(input: {
  category: string;
  subject: string;
  message: string;
  storeId?: number;
  relatedId?: number;
}): Promise<ActionResult<Sent>> {
  return runAction(async () => {
    const res = await api.post<TicketResponse>(
      "/v1/support/tickets",
      {
        category: input.category,
        subject: input.subject,
        message: input.message,
        ...(input.storeId && { store_id: toId(input.storeId, "store") }),
        ...(input.relatedId && { related_id: toId(input.relatedId, "related item") }),
      },
      { headers: await writeHeaders("personal") },
    );
    return { message: res.message ?? null, ticket: res.data };
  });
}

// The ticket waits for support again. A closed ticket: 422 ticket_closed
export async function replyToTicket(
  ticketId: number,
  body: string,
): Promise<ActionResult<Sent>> {
  return runAction(async () => {
    const res = await api.post<TicketResponse>(
      `/v1/my/support/tickets/${toId(ticketId, "ticket")}/messages`,
      { body },
      { headers: await writeHeaders("personal") },
    );
    return { message: res.message ?? null, ticket: res.data };
  });
}

export async function closeTicket(ticketId: number): Promise<ActionResult<Sent>> {
  return runAction(async () => {
    const res = await api.post<TicketResponse>(
      `/v1/my/support/tickets/${toId(ticketId, "ticket")}/close`,
      {},
      { headers: await writeHeaders("personal") },
    );
    return { message: res.message ?? null, ticket: res.data };
  });
}
