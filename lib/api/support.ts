import "server-only";

import { unstable_rethrow } from "next/navigation";

import { readHeaders, toId } from "@/lib/listing-mode";
import type { SupportTicket, SupportTicketList } from "@/types/support";

import { api } from "./client";
import { ForbiddenError, NotFoundError } from "./errors";

// The signed-in user's tickets, newest activity first. Per user, never cached.
// null = couldn't be loaded, never shown as an empty list
export async function getMyTickets({
  status,
  page,
}: {
  status?: string;
  page?: number;
}): Promise<SupportTicketList | null> {
  try {
    const res = await api.get<{ data: SupportTicketList }>("/v1/my/support/tickets", {
      headers: await readHeaders("personal"),
      query: { status: status ?? "all", page },
    });
    return res.data;
  } catch (error) {
    // A 401 redirects to sign-in
    unstable_rethrow(error);
    console.error("[support] failed to load the tickets", error);
    return null;
  }
}

// One ticket with its messages. Opening it marks support's replies read.
// null = not found (or not the user's), undefined = couldn't be loaded
export async function getTicket(id: number): Promise<SupportTicket | null | undefined> {
  try {
    const res = await api.get<{ data: SupportTicket }>(
      `/v1/my/support/tickets/${toId(id, "ticket")}`,
      { headers: await readHeaders("personal") },
    );
    return res.data;
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof NotFoundError || error instanceof ForbiddenError) return null;
    console.error(`[support] failed to load ticket ${id}`, error);
    return undefined;
  }
}
