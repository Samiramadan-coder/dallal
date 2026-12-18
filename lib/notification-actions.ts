"use server";

import { cookies } from "next/headers";

import { version } from "@/package.json";
import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { readHeaders, toMode } from "@/lib/listing-mode";
import { PUSH_TOKEN_COOKIE, pushDeviceKey } from "@/lib/push-device";
import { getCurrentUser } from "@/lib/session";
import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_CHANNELS,
  type AppNotification,
  type NotificationCategory,
  type NotificationChannel,
  type NotificationPage,
} from "@/types/notifications";

// The newest few, for the header's bell menu (loaded when it opens). An
// expired session fails here instead of sending the user to sign-in
export async function getLatestNotifications(
  limit = 5,
  // Whose notifications: the person's or the active store's (from the session)
  mode?: unknown,
): Promise<ActionResult<{ notifications: AppNotification[]; unreadCount: number }>> {
  return runAction(async () => {
    const res = await api.get<{ data: NotificationPage }>("/v1/notifications", {
      cache: "no-store",
      skipAuthRedirect: true,
      headers: mode === undefined ? undefined : await readHeaders(toMode(mode)),
    });
    return {
      notifications: res.data.data.slice(0, Math.min(Math.max(1, limit), 20)),
      unreadCount: res.data.unread_count,
    };
  });
}

// Marks the given notifications read; with no ids, all of them.
// Answers the new unread count
export async function markNotificationsRead(
  ids?: number[],
  mode?: unknown,
): Promise<ActionResult<{ unreadCount: number | null }>> {
  return runAction(async () => {
    // Action arguments come from the client
    const clean = (ids ?? []).filter((id) => Number.isInteger(id) && id > 0);
    const res = await api.post<{ data?: { unread_count?: number } }>(
      "/v1/notifications/read",
      clean.length > 0 ? { ids: clean } : {},
      mode === undefined ? undefined : { headers: await readHeaders(toMode(mode)) },
    );
    return { unreadCount: res?.data?.unread_count ?? null };
  });
}

// Turns one channel of one category on or off. A locked channel answers 422
export async function updateNotificationPreference(
  category: NotificationCategory,
  channel: NotificationChannel,
  enabled: boolean,
): Promise<ActionResult> {
  return runAction(async () => {
    if (!NOTIFICATION_CATEGORIES.includes(category) || !NOTIFICATION_CHANNELS.includes(channel)) {
      throw new Error("Invalid notification preference");
    }
    await api.put("/v1/me/notification-preferences", {
      preferences: [{ category, channel, enabled: Boolean(enabled) }],
    });
  });
}

const YEAR = 60 * 60 * 24 * 365;

// Registers this browser's FCM token on the account (201 new, 200 known),
// after sign-in and whenever FCM gives a new token
export async function registerPushDevice(token: string): Promise<ActionResult> {
  return runAction(async () => {
    if (typeof token !== "string" || !token.trim() || token.length > 4096) {
      throw new Error("Invalid push token");
    }
    const user = await getCurrentUser();
    if (!user) throw new Error("Not signed in");

    await api.post("/v1/devices", {
      token,
      platform: "web",
      app_version: version,
    });
    (await cookies()).set(PUSH_TOKEN_COOKIE, pushDeviceKey(user.id, token), {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: YEAR,
    });
  });
}
