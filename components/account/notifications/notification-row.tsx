"use client";

import { Check } from "lucide-react";
import { useFormatter, useNow, useTranslations } from "next-intl";
import { toast } from "@/lib/toast";

import { Link, useRouter } from "@/i18n/navigation";
import { markNotificationsRead } from "@/lib/notification-actions";
import { NOTIFICATIONS_ARRIVED_EVENT, notificationHref } from "@/lib/notification-link";
import { cn } from "@/lib/utils";
import { useUser } from "@/providers/user-data";
import type { AppNotification } from "@/types/notifications";

import CategoryIcon from "./category-icon";

export default function NotificationRow({
  notification,
  compact = false,
}: {
  notification: AppNotification;
  // The overview's short list: no "mark read" button
  compact?: boolean;
}) {
  const t = useTranslations("Notifications");
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });
  const router = useRouter();
  const { user } = useUser();
  const { id, read } = notification;

  // The counts in the sidebar, the tabs and the header's bell follow
  function markRead() {
    markNotificationsRead([id]).then((result) => {
      if (!result.ok) toast.error(result.message);
      else window.dispatchEvent(new Event(NOTIFICATIONS_ARRIVED_EVENT));
      router.refresh();
    });
  }

  return (
    <li
      className={cn(
        "relative flex items-start gap-3 rounded-2xl border p-4",
        read ? "border-[#efe8db] bg-white" : "border-[rgba(27,107,74,0.18)] bg-[#f7fbf8]",
      )}
    >
      <CategoryIcon category={notification.category} />
      <div className="min-w-0 flex-1">
        <Link
          href={notificationHref(notification.link, notification.type, !!user?.stores?.length)}
          onClick={read ? undefined : markRead}
          className="flex items-center gap-2 text-sm font-semibold text-foreground after:absolute after:inset-0 hover:text-[#1B6B4A]"
        >
          <span className="truncate">{notification.title}</span>
          {!read && <span className="size-2 shrink-0 rounded-full bg-[#C9A24D]" aria-label={t("unreadDot")} />}
        </Link>
        <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{notification.body}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {notification.category_label} ·{" "}
          <time dateTime={notification.created_at} suppressHydrationWarning>
            {format.relativeTime(new Date(notification.created_at), now)}
          </time>
        </p>
      </div>
      {!read && !compact && (
        <button
          type="button"
          onClick={markRead}
          aria-label={t("markRead")}
          title={t("markRead")}
          className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#e2d9c6] text-muted-foreground hover:bg-white hover:text-[#1B6B4A]"
        >
          <Check className="size-4" />
        </button>
      )}
    </li>
  );
}
