// Chat (GET /v1/chats, /v1/chats/{id}/messages). Apidog: User — App & Website / Chat

import type { ListingMode } from "./listing";
import type { PageMeta } from "./listing";
import type { Money } from "./plans";

export type ChatMode = ListingMode;

export type UnreadTotals = { personal: number; store: number };

// What the thread is about: a listing, or a sell request
export type ChatSubject = {
  type: string;
  id: number;
  title: string;
  status: string;
  price: Money | null;
  cover_url: string | null;
};

// The other side: a store (name, slug, logo) or a person (name is null for
// a buyer the store hasn't a name for)
export type ChatWith = {
  type: "store" | "person";
  id: number;
  user_id: number;
  name: string | null;
  slug?: string;
  logo_url?: string | null;
};

export type ChatSender = {
  type: "person" | "store" | "system";
  // A store member shows the name they chose for chats
  name: string | null;
  user_id: number | null;
};

export type ChatOffer = {
  id: number;
  // made, accepted, … (the API's list isn't published: unknown ones render as text)
  action: string;
  // The total for every piece
  amount: Money;
  quantity: number;
  unit_amount?: Money | null;
  deal_id: number | null;
  reserved_until: string | null;
};

// Only for the receiver: a phone number or link in the first message, or a
// phrase scammers use
export type ChatWarning = { code: string; text: string };

export type ChatMessage = {
  id: number;
  thread_id: number;
  type: "text" | "image" | "location" | "offer" | "system";
  mine: boolean;
  sender: ChatSender;
  body: string | null;
  offer?: ChatOffer | null;
  // System lines: cross_country, sold, deal_completed, …
  notice: string | null;
  // Links valid for one hour
  photos: string[];
  location: { lat: number; lng: number; label: string | null } | null;
  warnings: ChatWarning[];
  read_at: string | null;
  created_at: string;
};

// cross_country, aml
export type ChatNotice = { code: string; text: string };

export type ChatThread = {
  id: number;
  box: ChatMode;
  subject: ChatSubject;
  with: ChatWith;
  store_id: number | null;
  last_message: ChatMessage | null;
  unread: number;
  last_message_at: string;
  // Only on the opened thread
  notices?: ChatNotice[];
  meeting_places?: unknown[];
  safety_tips?: unknown[];
  blocked?: boolean;
  blocked_by_me?: boolean;
};

export type ChatList = {
  box: ChatMode;
  unread: UnreadTotals;
  data: ChatThread[];
  meta: PageMeta;
};

// 30 messages, oldest first
export type ChatMessagePage = {
  thread: ChatThread;
  data: ChatMessage[];
  has_more: boolean;
};
