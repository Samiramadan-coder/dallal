import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import type {
  CategoryPreferences,
  NotificationCategory,
  NotificationPage,
} from "@/types/notifications";

import { api, type RequestOptions } from "./client";

// Per user, never cached
const PRIVATE: RequestOptions = { cache: "no-store" };

type Envelope<T> = { data: T };

// null = couldn't load it (not the same as having nothing)
async function read<T>(label: string, load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (error) {
    // A 401 redirects to sign-in
    unstable_rethrow(error);
    console.error(`[notifications] failed to load ${label}`, error);
    return null;
  }
}

// Newest first, 20 a page. The API does the filtering. (Primitives rather
// than an object, so cache() matches repeat calls in one request)
export const getNotifications = cache(
  async (
    unread?: boolean,
    category?: NotificationCategory,
    page?: number,
  ): Promise<NotificationPage | null> =>
    read("the notifications", async () => {
      const res = await api.get<Envelope<NotificationPage>>("/v1/notifications", {
        ...PRIVATE,
        query: { unread: unread || undefined, category, page: page && page > 1 ? page : undefined },
      });
      return res.data;
    }),
);

// Every category with its label and its in-app / push / email switches
export const getNotificationPreferences = cache(
  async (): Promise<CategoryPreferences[] | null> =>
    read("the notification preferences", async () => {
      const res = await api.get<Envelope<CategoryPreferences[]>>(
        "/v1/me/notification-preferences",
        PRIVATE,
      );
      return res.data;
    }),
);
