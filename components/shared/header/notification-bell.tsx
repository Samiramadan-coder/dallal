"use client";

import { useEffect, useState, useTransition } from "react";
import { Bell } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { Link, useRouter } from "@/i18n/navigation";
import {
  getLatestNotifications,
  markNotificationsRead,
} from "@/lib/notification-actions";
import {
  NOTIFICATIONS_ARRIVED_EVENT,
  NOTIFICATIONS_PATH,
} from "@/lib/notification-link";
import { useUser } from "@/providers/user-data";
import type { AppNotification } from "@/types/notifications";

import BellItem from "./bell-item";

// The bell with the unread count, and a menu with the latest notifications,
// loaded each time it opens. The count comes from /me until the menu has
// loaded the list's own count
export default function NotificationBell() {
  const t = useTranslations("Notifications");
  const router = useRouter();
  const { user } = useUser();
  const [list, setList] = useState<AppNotification[] | null>(null);
  const [listUnread, setListUnread] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, startLoading] = useTransition();
  const userId = user?.id;

  // /me's count can lag behind the notifications list, so ask the list for
  // the real count as soon as the bell mounts, not only when it opens
  useEffect(() => {
    if (!userId) return;
    let ignore = false;
    function refresh() {
      getLatestNotifications().then((result) => {
        if (ignore || !result.ok) return;
        setList(result.data.notifications);
        setListUnread(result.data.unreadCount);
      });
    }
    refresh();
    // A push arrived: the count held here would otherwise stay stale
    window.addEventListener(NOTIFICATIONS_ARRIVED_EVENT, refresh);
    return () => {
      ignore = true;
      window.removeEventListener(NOTIFICATIONS_ARRIVED_EVENT, refresh);
    };
  }, [userId]);

  if (!user) return null;

  const unread = listUnread ?? user.unread_counts?.notifications ?? 0;
  const label = unread > 0 ? t("bellUnread", { count: unread }) : t("bell");

  function load(open: boolean) {
    if (!open) return;
    startLoading(async () => {
      const result = await getLatestNotifications();
      setFailed(!result.ok);
      if (result.ok) {
        setList(result.data.notifications);
        setListUnread(result.data.unreadCount);
      }
    });
  }

  function opened(notification: AppNotification) {
    if (notification.read) return;
    markNotificationsRead([notification.id]).then(() => router.refresh());
    setList(
      (current) =>
        current?.map((n) =>
          n.id === notification.id ? { ...n, read: true } : n,
        ) ?? null,
    );
    setListUnread((count) => (count ? count - 1 : count));
  }

  return (
    <DropdownMenu onOpenChange={load}>
      <DropdownMenuTrigger
        aria-label={label}
        title={label}
        className="relative flex size-9 items-center justify-center rounded-full text-[rgba(245,240,232,0.75)] outline-none hover:bg-[rgba(201,164,69,0.08)] hover:text-[#C9A445] focus-visible:ring-2 focus-visible:ring-[#C9A445]/50 data-[state=open]:text-[#C9A445]"
      >
        <Bell className="size-4.5" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -inset-e-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C9A445] px-1 text-[10px] font-bold leading-none text-[#0D3525]">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[rgba(201,164,69,0.2)] bg-[#0D3525] p-0 text-[#FAF6EF] shadow-[0_16px_48px_rgba(0,0,0,0.6)] ring-0"
      >
        <p className="border-b border-[rgba(201,164,69,0.12)] px-4 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#C9A445]">
          {t("bell")}
        </p>

        {list === null && loading ? (
          <div className="flex justify-center py-8 text-[#C9A445]">
            <Spinner />
          </div>
        ) : failed && !list ? (
          <p className="px-4 py-8 text-center text-sm text-[rgba(245,240,232,0.6)]">
            {t("loadError")}
          </p>
        ) : !list?.length ? (
          <p className="px-4 py-8 text-center text-sm text-[rgba(245,240,232,0.6)]">
            {t("empty")}
          </p>
        ) : (
          list.map((notification) => (
            <BellItem
              key={notification.id}
              notification={notification}
              onOpen={opened}
            />
          ))
        )}

        <DropdownMenuItem
          asChild
          className="cursor-pointer justify-center rounded-none py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#C9A445] focus:bg-[rgba(201,164,69,0.08)] focus:text-[#C9A445]"
        >
          <Link href={NOTIFICATIONS_PATH}>{t("seeAll")}</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
