import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { NOTIFICATIONS_PATH } from "@/lib/notification-link";
import MoreTabs from "./more-tabs";
import { cn } from "@/lib/utils";
import type { NotificationCategory } from "@/types/notifications";

// Shown as tabs after All and Unread; the rest go under "More"
const VISIBLE_CATEGORIES = 4;

const TAB =
  "flex items-center gap-1.5 whitespace-nowrap border-b-2 pb-1.5 text-sm font-bold";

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

  const shown = tabs.slice(0, 2 + VISIBLE_CATEGORIES);
  const more = tabs.slice(2 + VISIBLE_CATEGORIES);

  // Text tabs, the active one underlined (like the offers page's sides)
  return (
    <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {shown.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          aria-current={tab.active ? "page" : undefined}
          className={cn(
            TAB,
            tab.active
              ? "border-[#1B6B4A] text-[#0F4A31]"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {tab.label}
          {!!tab.count && (
            <span className="rounded-full bg-[#C9A24D] px-1.5 text-[10px] leading-4 text-white">{tab.count}</span>
          )}
        </Link>
      ))}
      {more.length > 0 && <MoreTabs tabs={more} className={TAB} />}
    </nav>
  );
}
