"use client";

import { useFormatter, useNow } from "next-intl";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Link } from "@/i18n/navigation";
import { notificationHref } from "@/lib/notification-link";
import { cn } from "@/lib/utils";
import type { AppNotification } from "@/types/notifications";

// One notification in the bell menu: a gold dot while unread
export default function BellItem({
  notification,
  onOpen,
  hasStore,
}: {
  notification: AppNotification;
  onOpen: (notification: AppNotification) => void;
  hasStore: boolean;
}) {
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });

  return (
    <DropdownMenuItem
      asChild
      className="cursor-pointer rounded-none border-b border-[rgba(201,164,69,0.1)] px-4 py-3 focus:bg-[rgba(201,164,69,0.08)]"
    >
      <Link href={notificationHref(notification.link, notification.type, hasStore)} onClick={() => onOpen(notification)}>
        <span className="flex w-full items-start gap-2.5">
          <span
            className={cn(
              "mt-1.5 size-1.5 shrink-0 rounded-full",
              notification.read ? "bg-transparent" : "bg-[#C9A445]",
            )}
            aria-hidden
          />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-[#FAF6EF]">
              {notification.title}
            </span>
            <span className="block truncate text-xs text-[rgba(245,240,232,0.6)]">
              {notification.body}
            </span>
            <time
              dateTime={notification.created_at}
              suppressHydrationWarning
              className="mt-1 block text-[11px] text-[rgba(245,240,232,0.45)]"
            >
              {format.relativeTime(new Date(notification.created_at), now)}
            </time>
          </span>
        </span>
      </Link>
    </DropdownMenuItem>
  );
}
