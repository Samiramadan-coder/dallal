import { unstable_rethrow } from "next/navigation";

import { redirect } from "@/i18n/server-navigation";
import { api } from "@/lib/api/client";
import { resolveLocale } from "@/lib/api/locale";
import { notificationHref } from "@/lib/notification-link";
import { getCurrentUser } from "@/lib/session";

type Props = {
  searchParams: Promise<{
    screen?: string;
    id?: string;
    n?: string;
    type?: string;
    store?: string;
    sell_request?: string;
  }>;
};

// Where a clicked push lands (see public/firebase-messaging-sw.js): marks
// that notification read, then opens the page it is about
export default async function Page({ searchParams }: Props) {
  const { screen, id, n, type, store, sell_request } = await searchParams;

  const notificationId = Number(n);
  if (Number.isInteger(notificationId) && notificationId > 0) {
    try {
      await api.post("/v1/notifications/read", { ids: [notificationId] });
    } catch (error) {
      // Opening the page matters more than the read mark
      unstable_rethrow(error);
      console.error("[notifications] marking the push read failed", error);
    }
  }

  const user = await getCurrentUser();

  return redirect({
    href: notificationHref(
      screen
        ? { screen, id: id ?? null, store_id: Number(store) || null, sell_request_id: Number(sell_request) || null }
        : null,
      type,
      !!user?.stores?.length,
    ),
    locale: await resolveLocale(),
  });
}
