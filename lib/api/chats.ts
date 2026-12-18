import "server-only";

import { unstable_rethrow } from "next/navigation";

import { readHeaders } from "@/lib/listing-mode";
import type { ChatList, ChatMessagePage, ChatMode, UnreadTotals } from "@/types/chat";

import { api } from "./client";

// null = couldn't be loaded (or isn't the user's), never shown as empty

// The user's threads (box personal) or the managed store's (box store).
// Per user, never cached. `q` and `filter` (unread, offers, reserved) are for
// the API to apply: GET /chats documents only box and page so far, so they
// have no effect until the backend adds them
export async function getChats(
  box: ChatMode,
  { page, q, filter }: { page?: number; q?: string; filter?: string } = {},
): Promise<ChatList | null> {
  try {
    const res = await api.get<{ data: ChatList }>("/v1/chats", {
      cache: "no-store",
      headers: await readHeaders(box),
      query: { box, page: page && page > 1 ? page : undefined, q: q || undefined, filter },
    });
    return res.data;
  } catch (error) {
    // A 401 redirects to sign-in
    unstable_rethrow(error);
    console.error("[chats] failed to load the chats", error);
    return null;
  }
}

// Unread messages in both boxes: the chat list carries the person's and the
// store's apart (/me has one count only). null when it couldn't be loaded
export async function getChatUnreadTotals(): Promise<UnreadTotals | null> {
  try {
    const res = await api.get<{ data: ChatList }>("/v1/chats", {
      cache: "no-store",
      skipAuthRedirect: true,
      // Not readHeaders: session.ts calls this, and readHeaders reads the session
      headers: { "X-Acting-As": "personal" },
      query: { box: "personal" },
    });
    return res.data.unread ?? null;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[chats] failed to load the unread totals", error);
    return null;
  }
}

// The latest 30 messages of a thread, with the thread itself
export async function getChatMessages(box: ChatMode, threadId: number): Promise<ChatMessagePage | null> {
  try {
    const res = await api.get<{ data: ChatMessagePage }>(`/v1/chats/${threadId}/messages`, {
      cache: "no-store",
      headers: await readHeaders(box),
    });
    return res.data;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[chats] failed to load the messages", error);
    return null;
  }
}
