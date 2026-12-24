// Notifications (GET /notifications) and their preferences

import type { PageMeta } from "./listing";

export const NOTIFICATION_CATEGORIES = [
  "messages",
  "offers",
  "reviews",
  "verification",
  "listings",
  "billing",
  "saved",
  "sell_requests",
  "account",
] as const;
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];

// Where a notification leads: dallal://<screen>/<id> in the app
export type NotificationLink = {
  screen: string;
  id: number | string | null;
  // Sent when the person got it as a member of a store (offers, deals, chat,
  // sell requests): open it on the store's side (DH-162)
  store_id?: number | null;
  // On deals that come from a sell request
  sell_request_id?: number | null;
  url: string;
};

export type AppNotification = {
  id: number;
  // e.g. chat.message, offer.received, listing.approved
  type: string;
  category: NotificationCategory;
  // Localized by the API
  category_label: string;
  title: string;
  body: string;
  link: NotificationLink | null;
  read: boolean;
  created_at: string;
};

export type NotificationPage = {
  unread_count: number;
  data: AppNotification[];
  meta: PageMeta & { per_page: number };
};

export const NOTIFICATION_CHANNELS = ["in_app", "push", "email"] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

export type ChannelPreference = {
  label: string;
  enabled: boolean;
  // Can't be changed (the account category's in-app and email)
  locked: boolean;
};

export type CategoryPreferences = {
  category: NotificationCategory;
  label: string;
  channels: Record<NotificationChannel, ChannelPreference>;
};
