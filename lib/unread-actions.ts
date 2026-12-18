"use server";

import { getChatUnreadTotals } from "@/lib/api/chats";
import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { readHeaders, toMode } from "@/lib/listing-mode";
import { getCurrentUser } from "@/lib/session";
import type { NotificationPage } from "@/types/notifications";
import type { User } from "@/types/global";

export type UnreadSnapshot = {
  unread_counts: User["unread_counts"];
  store_unread_counts: User["store_unread_counts"];
  // The unread notifications of the mode the header shows
  notifications: number;
};

// The header's counts, read again without a page load: /me, plus the chat
// list's totals for a store owner, plus the store's notifications in store
// mode. At most 3 API calls a poll (the API allows about 60 a minute). The store comes from the session,
// never from the client
export async function getUnreadCounts(mode: unknown): Promise<ActionResult<UnreadSnapshot>> {
  return runAction(async () => {
    const box = toMode(mode);
    const user = await getCurrentUser();
    if (!user) throw new Error("Not signed in");

    // /me has one messages count. With a store, the chat list tells the
    // person's and the store's apart. Without one, /me's is the person's
    const [chats, notifications] = await Promise.all([
      user.store ? getChatUnreadTotals() : null,
      box === "store" && user.store
        ? api
            .get<{ data: NotificationPage }>("/v1/notifications", {
              cache: "no-store",
              skipAuthRedirect: true,
              headers: await readHeaders("store"),
            })
            .then((res) => res.data.unread_count)
        : user.unread_counts.notifications,
    ]);

    return {
      unread_counts: chats
        ? { ...user.unread_counts, messages: chats.personal }
        : user.unread_counts,
      store_unread_counts: chats ? { messages: chats.store } : null,
      notifications,
    };
  });
}
