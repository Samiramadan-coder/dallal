"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";

import EnablePush from "@/components/account/notifications/enable-push";
import { Switch } from "@/components/ui/switch";
import { updateNotificationPreference } from "@/lib/notification-actions";
import {
  NOTIFICATION_CHANNELS,
  type CategoryPreferences,
  type NotificationCategory,
  type NotificationChannel,
} from "@/types/notifications";

import SettingsCard from "./settings-card";

// In-app / push / email per category. Each switch saves on its own and
// flips back if the API says no (a locked channel answers 422)
export default function NotificationPreferences({
  initial,
}: {
  // null = couldn't be loaded
  initial: CategoryPreferences[] | null;
}) {
  const t = useTranslations("Settings.notifications");
  const [rows, setRows] = useState(initial ?? []);
  const [, startTransition] = useTransition();

  function set(category: NotificationCategory, channel: NotificationChannel, enabled: boolean) {
    setRows((current) =>
      current.map((row) =>
        row.category === category
          ? { ...row, channels: { ...row.channels, [channel]: { ...row.channels[channel], enabled } } }
          : row,
      ),
    );
  }

  function toggle(category: NotificationCategory, channel: NotificationChannel, enabled: boolean) {
    set(category, channel, enabled);
    startTransition(async () => {
      const result = await updateNotificationPreference(category, channel, enabled);
      if (!result.ok) {
        set(category, channel, !enabled);
        toast.error(result.message);
      }
    });
  }

  // Channel names come from the API, like the category names
  const channelLabels = rows[0]?.channels;

  return (
    <SettingsCard title={t("title")} description={t("description")}>
      <div className="mb-4">
        <EnablePush />
      </div>
      {!initial ? (
        <p role="alert" className="text-sm text-muted-foreground">
          {t("loadError")}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground">
                <th className="py-2 text-start font-semibold">{t("category")}</th>
                {NOTIFICATION_CHANNELS.map((channel) => (
                  <th key={channel} className="w-24 py-2 text-center font-semibold">
                    {channelLabels?.[channel]?.label ?? channel}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.category} className="border-t border-[#efe8db]">
                  <td className="py-3 font-medium text-foreground">{row.label}</td>
                  {NOTIFICATION_CHANNELS.map((channel) => {
                    const pref = row.channels[channel];
                    if (!pref) return <td key={channel} />;
                    return (
                      <td key={channel} className="py-3 text-center">
                        <Switch
                          aria-label={`${row.label}: ${pref.label}`}
                          checked={pref.enabled}
                          disabled={pref.locked}
                          title={pref.locked ? t("locked") : undefined}
                          onCheckedChange={(enabled) => toggle(row.category, channel, enabled)}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SettingsCard>
  );
}
