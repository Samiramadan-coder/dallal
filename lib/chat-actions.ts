"use server";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { readHeaders, toId, toMode, writeHeaders } from "@/lib/listing-mode";
import type { ChatMessage, ChatMessagePage, ChatThread, UnreadTotals } from "@/types/chat";

// The chat's moves. mode: who acts, the user or the store the dashboard
// manages (a viewer can read and mark read, but not send: store_role).
// Failures carry the
// API's code: listing_not_available, own_listing, blocked, store_role

type Envelope<T> = { data: T };

// Opens the chat about a listing (or finds the one that exists)
export async function startChat(listingId: number): Promise<ActionResult<{ id: number }>> {
  return runAction(async () => {
    const res = await api.post<Envelope<ChatThread>>(
      "/v1/chats",
      { listing_id: toId(listingId, "listing") },
      { headers: await writeHeaders("personal") },
    );
    return { id: res.data.id };
  });
}

function send(threadId: number, mode: unknown, body: object | FormData): Promise<ActionResult<ChatMessage>> {
  return runAction(async () => {
    const res = await api.post<Envelope<ChatMessage>>(
      `/v1/chats/${toId(threadId, "thread")}/messages`,
      body,
      { headers: await writeHeaders(toMode(mode)) },
    );
    return res.data;
  });
}

export async function sendText(threadId: number, mode: unknown, body: string) {
  return send(threadId, mode, { type: "text", body: String(body).slice(0, 2000) });
}

export async function sendLocation(
  threadId: number,
  mode: unknown,
  place: { lat: number; lng: number; label?: string },
) {
  return send(threadId, mode, {
    type: "location",
    lat: Number(place.lat),
    lng: Number(place.lng),
    label: place.label || undefined,
  });
}

// 1–5 photos (≤ 10 MB each), with a caption. FormData: photos[], body?
export async function sendPhotos(threadId: number, mode: unknown, form: FormData) {
  form.set("type", "image");
  return send(threadId, mode, form);
}

// New messages after `afterId` (the poll), or older ones before `beforeId`
export async function pollMessages(
  threadId: number,
  mode: unknown,
  cursor: { after_id: number } | { before_id: number },
): Promise<ActionResult<ChatMessagePage>> {
  return runAction(async () => {
    const res = await api.get<Envelope<ChatMessagePage>>(`/v1/chats/${toId(threadId, "thread")}/messages`, {
      cache: "no-store",
      headers: await readHeaders(toMode(mode)),
      query: cursor,
    });
    return res.data;
  });
}

// The other side's messages are read: both boxes' unread totals
export async function markRead(threadId: number, mode: unknown): Promise<ActionResult<{ unread: UnreadTotals }>> {
  return runAction(async () => {
    const res = await api.post<Envelope<{ unread: UnreadTotals }>>(
      `/v1/chats/${toId(threadId, "thread")}/read`,
      {},
      { headers: await readHeaders(toMode(mode)) },
    );
    return { unread: res.data.unread };
  });
}
