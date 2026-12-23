"use server";

import { getActiveStoreId, actingAs } from "@/lib/active-store";
import { getChatUnreadTotals } from "@/lib/api/chats";
import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { toMode } from "@/lib/listing-mode";
import { getCurrentUser } from "@/lib/session";
import type { NotificationPage } from "@/types/notifications";
import type { User } from "@/types/global";

type Counts = { messages: number; notifications?: number };

export type UnreadSnapshot = {
  // The person's counts. notifications is left out when this poll didn't ask
  // for them (store mode): the page keeps the last one
  unread_counts: Counts;
  // The store's; null without a store. Same rule for notifications
  store_unread_counts: Counts | null;
  // The unread notifications of the mode the header shows
  notifications: number;
};

async function storeNotifications(storeId: number): Promise<number> {
  const res = await api.get<{ data: NotificationPage }>("/v1/notifications", {
    cache: "no-store",
    skipAuthRedirect: true,
    headers: actingAs(storeId),
  });
  return res.data.unread_count;
}

// The header's counts, read again without a page load. At most 2 API calls a
// poll (the API allows about 60 a minute, shared with everything else):
// - personal mode: /me (it carries the person's counts), plus the chat list
//   for a store owner, whose totals split the person's messages from the
//   store's
// - store mode: the chat list (both message totals) and the store's
//   notifications. /me is skipped: the store comes from the session's
//   cookie, and only falls back to /me when there is none (or it went stale)
// The store never comes from the client
export async function getUnreadCounts(mode: unknown): Promise<ActionResult<UnreadSnapshot>> {
  return runAction(async () => {
    const box = toMode(mode);

    if (box === "store") {
      const storeId = await getActiveStoreId();
      if (storeId) {
        try {
          const [chats, notifications] = await Promise.all([getChatUnreadTotals(), storeNotifications(storeId)]);
          if (chats) {
            return {
              unread_counts: { messages: chats.personal },
              store_unread_counts: { messages: chats.store, notifications },
              notifications,
            };
          }
        } catch {
          // A stale cookie (the store was left): ask /me who the store is
        }
      }
    }

    const user = await getCurrentUser();
    if (!user) throw new Error("Not signed in");
    return personalOrFallback(user, box);
  });
}

async function personalOrFallback(user: User, box: "personal" | "store"): Promise<UnreadSnapshot> {
  const chats = user.store ? await getChatUnreadTotals() : null;
  const storeNow = box === "store" && user.store ? await storeNotifications(user.store.id) : null;
  return {
    unread_counts: chats ? { ...user.unread_counts, messages: chats.personal } : user.unread_counts,
    store_unread_counts: chats ? { messages: chats.store, notifications: storeNow ?? undefined } : null,
    notifications: storeNow ?? user.unread_counts.notifications,
  };
}
