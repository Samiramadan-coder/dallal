import "server-only";

import { cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";

import type { SupportTicket } from "@/types/support";
import { toId } from "@/lib/listing-mode";

import { api } from "./client";
import {
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "./errors";

// A suspended or banned account can't sign in (DH-150). The login 403
// carries { status, reason, until } and a support-only token, which opens
// and follows a support ticket (the appeal) and nothing else.
// They live in one httpOnly cookie, apart from the session cookies
const HOLD_COOKIE = "account_hold";
// Used when the API doesn't say how long the support token lasts
const HOLD_MAX_AGE = 60 * 60;

export const APPEAL_CATEGORY = "appeal";

export type AccountHold = {
  status: "suspended" | "banned";
  // In the language of the sign-in request
  reason: string | null;
  // When the suspension ends; null when banned (or open-ended)
  until: string | null;
  // The support-only token; null if the API didn't send one
  token: string | null;
  // appeal.allowed: whether an appeal can be opened (once per sanction).
  // null when the API didn't say
  appealAllowed: boolean | null;
  // appeal.ticket_id: the appeal already opened for this sanction
  appealTicketId: number | null;
};

type HoldCookie = AccountHold & { expires_in: number };
// What the cookie holds: also when the support token runs out (ms)
type StoredHold = AccountHold & { expires_at?: number };

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function positiveId(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value > 0 ? value : null;
}

// Reads the hold from a login 403, or null for any other error.
// The token is in data.support { token, expires_in } (DH-150); the flat
// support_token / token names are kept as a fallback
export function accountHoldFrom(error: unknown): HoldCookie | null {
  if (!(error instanceof ForbiddenError)) return null;
  const body = error.body as { data?: Record<string, unknown> } | undefined;
  const data = body?.data;
  if (!data) return null;
  if (data.status !== "suspended" && data.status !== "banned") return null;
  const support = (data.support ?? {}) as Record<string, unknown>;
  // { allowed, ticket_id } (DH-150)
  const appeal = (data.appeal ?? {}) as Record<string, unknown>;

  const expiresIn =
    [support.expires_in, data.support_expires_in, data.expires_in].find(
      (v): v is number => typeof v === "number" && v > 0,
    ) ?? HOLD_MAX_AGE;

  return {
    status: data.status,
    reason: text(data.reason) ?? text(error.message),
    until: data.status === "banned" ? null : text(data.until),
    token:
      text(support.token) ?? text(data.support_token) ?? text(data.token),
    appealAllowed: typeof appeal.allowed === "boolean" ? appeal.allowed : null,
    appealTicketId: positiveId(appeal.ticket_id),
    expires_in: expiresIn,
  };
}

// Only works in Server Actions and Route Handlers
export async function setAccountHold(hold: HoldCookie): Promise<void> {
  const { expires_in, ...value } = hold;
  const stored: StoredHold = {
    ...value,
    expires_at: Date.now() + expires_in * 1000,
  };
  (await cookies()).set(HOLD_COOKIE, JSON.stringify(stored), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: expires_in,
  });
}

// The appeal just sent, as the next sign-in would report it: one per
// sanction, followed by its ticket. The cookie still ends with the token.
// Only works in Server Actions and Route Handlers
export async function setAppealTicket(ticketId: number): Promise<void> {
  const raw = (await cookies()).get(HOLD_COOKIE)?.value;
  const hold = await getAccountHold();
  if (!raw || !hold) return;
  const { expires_at } = JSON.parse(raw) as StoredHold;
  await setAccountHold({
    ...hold,
    appealAllowed: false,
    appealTicketId: ticketId,
    expires_in: expires_at
      ? Math.max(1, Math.floor((expires_at - Date.now()) / 1000))
      : HOLD_MAX_AGE,
  });
}

// Only works in Server Actions and Route Handlers
export async function clearAccountHold(): Promise<void> {
  (await cookies()).delete(HOLD_COOKIE);
}

export async function getAccountHold(): Promise<AccountHold | null> {
  const raw = (await cookies()).get(HOLD_COOKIE)?.value;
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<AccountHold>;
    if (v.status !== "suspended" && v.status !== "banned") return null;
    return {
      status: v.status,
      reason: text(v.reason),
      until: text(v.until),
      token: text(v.token),
      appealAllowed: typeof v.appealAllowed === "boolean" ? v.appealAllowed : null,
      appealTicketId: positiveId(v.appealTicketId),
    };
  } catch {
    return null;
  }
}

// Requests made with the support-only token, never the session's. A 401
// (the token ran out) is thrown instead of redirecting to sign-in
export function holdOptions(token: string) {
  return {
    auth: false,
    skipAuthRedirect: true,
    headers: {
      Authorization: `Bearer ${token}`,
      "X-Acting-As": "personal",
    },
  } as const;
}

export type AppealState =
  // The support token is missing or ran out: sign in again for a new one
  | { kind: "expired" }
  | { kind: "error" }
  // This sanction's appeal with its messages, or none yet
  | { kind: "ok"; ticket: SupportTicket | null };

// The appeal of this sanction: only the one the sign-in named
// (appeal.ticket_id). Without it there is none yet, whatever older appeals
// the account has: those were about earlier sanctions
export async function getAppeal(): Promise<AppealState> {
  const hold = await getAccountHold();
  if (!hold?.token) return { kind: "expired" };
  if (!hold.appealTicketId) return { kind: "ok", ticket: null };

  try {
    const res = await api.get<{ data: SupportTicket }>(
      `/v1/my/support/tickets/${toId(hold.appealTicketId, "ticket")}`,
      holdOptions(hold.token),
    );
    return { kind: "ok", ticket: res.data };
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof UnauthorizedError) return { kind: "expired" };
    if (error instanceof NotFoundError) return { kind: "ok", ticket: null };
    console.error("[appeal] failed to load the appeal", error);
    return { kind: "error" };
  }
}
