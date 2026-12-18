import { Bell } from "lucide-react";
import { getTranslations } from "next-intl/server";

import NotificationRow from "@/components/account/notifications/notification-row";
import { getNotifications } from "@/lib/api/notifications";

import OverviewPanel, { PanelEmpty } from "./panel";

const SHOWN = 5;

// The latest notifications
export default async function RecentActivity() {
  const [t, notifications] = await Promise.all([
    getTranslations("Account.overview.activity"),
    getNotifications(),
  ]);
  const latest = notifications?.data.slice(0, SHOWN) ?? [];

  return (
    <OverviewPanel title={t("title")} linkLabel={t("all")} href="/account/notifications">
      {!notifications ? (
        <PanelEmpty icon={Bell} text={t("loadError")} />
      ) : latest.length === 0 ? (
        <PanelEmpty icon={Bell} text={t("empty")} />
      ) : (
        <ul className="flex flex-col gap-2">
          {latest.map((notification) => (
            <NotificationRow key={notification.id} notification={notification} compact />
          ))}
        </ul>
      )}
    </OverviewPanel>
  );
}
