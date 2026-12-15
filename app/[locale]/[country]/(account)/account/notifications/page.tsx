import type { Metadata } from "next";
import { BellOff } from "lucide-react";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import EnablePush from "@/components/account/notifications/enable-push";
import NotificationFilterTabs from "@/components/account/notifications/filter-tabs";
import MarkAllRead from "@/components/account/notifications/mark-all-read";
import NotificationRow from "@/components/account/notifications/notification-row";
import AccountPageHeader from "@/components/account/page-header";
import Pagination from "@/components/reusable/pagination";
import { getNotificationPreferences, getNotifications } from "@/lib/api/notifications";
import { NOTIFICATION_CATEGORIES } from "@/types/notifications";

type Props = {
  searchParams: Promise<{ page?: string; unread?: string; category?: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account.pages.notifications");
  return { title: t("title") };
}

export default async function Page({ searchParams }: Props) {
  const params = await searchParams;
  const page = Number(params.page);
  const unread = params.unread === "1";
  const category = unread ? undefined : NOTIFICATION_CATEGORIES.find((c) => c === params.category);

  const [t, tPage, notifications, preferences] = await Promise.all([
    getTranslations("Notifications"),
    getTranslations("Account.pages.notifications"),
    getNotifications({ unread, category, page: Number.isInteger(page) ? page : undefined }),
    // Only for the category names on the tabs
    getNotificationPreferences(),
  ]);

  return (
    <div>
      <AccountPageHeader title={tPage("title")} description={tPage("description")} />

      <div className="mb-5 flex flex-col gap-3">
        <EnablePush />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <NotificationFilterTabs
            current={{ unread, category }}
            categories={preferences ?? []}
            unreadCount={notifications?.unread_count ?? 0}
          />
          {!!notifications?.unread_count && <MarkAllRead />}
        </div>
      </div>

      {!notifications ? (
        <AccountLoadError message={t("loadError")} />
      ) : notifications.data.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center">
          <BellOff className="size-8 text-[#C9A24D]" aria-hidden />
          <p className="mt-3 text-sm text-muted-foreground">
            {t(unread ? "emptyUnread" : category ? "emptyCategory" : "empty")}
          </p>
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-2.5">
            {notifications.data.map((notification) => (
              <NotificationRow key={notification.id} notification={notification} />
            ))}
          </ul>
          <Pagination page={notifications.meta.current_page} lastPage={notifications.meta.last_page} />
        </>
      )}
    </div>
  );
}
