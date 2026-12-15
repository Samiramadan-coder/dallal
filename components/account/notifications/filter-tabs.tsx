import { getTranslations } from "next-intl/server";

import TabHighlight from "@/components/motion/tab-highlight";
import { Link } from "@/i18n/navigation";
import { NOTIFICATIONS_PATH } from "@/lib/notification-link";
import { cn } from "@/lib/utils";
import type { NotificationCategory } from "@/types/notifications";

export type NotificationFilter = { unread: boolean; category?: NotificationCategory };

// Only sets ?unread=1 / ?category= in the URL: the API does the filtering.
// Category names come from the API (the preferences list)
export default async function NotificationFilterTabs({
  current,
  categories,
  unreadCount,
}: {
  current: NotificationFilter;
  categories: { category: NotificationCategory; label: string }[];
  unreadCount: number;
}) {
  const t = await getTranslations("Notifications");
  const tabs = [
    { key: "all", label: t("all"), href: NOTIFICATIONS_PATH, active: !current.unread && !current.category },
    {
      key: "unread",
      label: t("unread"),
      count: unreadCount,
      href: `${NOTIFICATIONS_PATH}?unread=1`,
      active: current.unread,
    },
    ...categories.map(({ category, label }) => ({
      key: category,
      label,
      href: `${NOTIFICATIONS_PATH}?category=${category}`,
      active: !current.unread && current.category === category,
    })),
  ];

  return (
    <nav className="flex flex-wrap gap-1 rounded-xl border border-[#e2d9c6] bg-white p-1 sm:w-fit">
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          aria-current={tab.active ? "page" : undefined}
          className={cn(
            "relative rounded-lg px-3 py-1.5 text-xs font-bold transition-colors duration-200",
            tab.active ? "text-white" : "text-muted-foreground hover:bg-[#f4f8f6] hover:text-foreground",
          )}
        >
          {tab.active && <TabHighlight group="notification-tabs" />}
          <span className="relative flex items-center gap-1.5">
            {tab.label}
            {!!tab.count && (
              <span
                className={cn(
                  "rounded-full px-1.5 text-[10px] leading-4",
                  tab.active ? "bg-white/25" : "bg-[#C9A24D] text-white",
                )}
              >
                {tab.count}
              </span>
            )}
          </span>
        </Link>
      ))}
    </nav>
  );
}
