"use server";

import { getTranslations } from "next-intl/server";

import { api } from "@/lib/api/client";
import {
  UnauthorizedError,
  toActionResult,
  type ActionResult,
} from "@/lib/api/errors";
import {
  APPEAL_CATEGORY,
  getAccountHold,
  holdOptions,
  setAppealTicket,
} from "@/lib/api/account-hold";
import { toId } from "@/lib/listing-mode";
import type { SupportTicket } from "@/types/support";

type TicketResponse = { message: string | null; data: SupportTicket };
type Sent = { message: string | null; ticket: SupportTicket };

// Runs `fn` with the support-only token from the suspended sign-in (see
// lib/api/account-hold). No token, or a 401 because it ran out, fails
// with code "expired": the page then asks to sign in again
async function withHoldToken<T>(
  fn: (token: string) => Promise<T>,
): Promise<ActionResult<T>> {
  const hold = await getAccountHold();
  const expired = async (): Promise<ActionResult<T>> => ({
    ok: false,
    code: "expired",
    message: (await getTranslations("Auth.Hold.expired"))("body"),
  });
  if (!hold?.token) return expired();

  try {
    return { ok: true, data: await fn(hold.token) };
  } catch (error) {
    if (error instanceof UnauthorizedError) return expired();
    return toActionResult(error);
  }
}

// Opens the appeal: a ticket in the appeal category
export async function openAppeal(message: string): Promise<ActionResult<Sent>> {
  const [t, hold] = await Promise.all([
    getTranslations("Auth.Hold.appeal"),
    getAccountHold(),
  ]);
  return withHoldToken(async (token) => {
    const res = await api.post<TicketResponse>(
      "/v1/support/tickets",
      {
        category: APPEAL_CATEGORY,
        subject: t(hold?.status === "banned" ? "subjectBanned" : "subject"),
        message: String(message),
      },
      holdOptions(token),
    );
    // The page then opens this ticket instead of the form
    await setAppealTicket(res.data.id);
    return { message: res.message ?? null, ticket: res.data };
  });
}

// Writes in the appeal. A closed ticket: 422 ticket_closed
export async function replyToAppeal(
  ticketId: number,
  body: string,
): Promise<ActionResult<Sent>> {
  return withHoldToken(async (token) => {
    const res = await api.post<TicketResponse>(
      `/v1/my/support/tickets/${toId(ticketId, "ticket")}/messages`,
      { body: String(body) },
      holdOptions(token),
    );
    return { message: res.message ?? null, ticket: res.data };
  });
}
