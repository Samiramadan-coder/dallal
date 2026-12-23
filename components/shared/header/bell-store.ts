"use client";

import { useSyncExternalStore } from "react";

import type { AccountMode } from "@/hooks/use-account-mode";
import { getLatestNotifications } from "@/lib/notification-actions";
import type { AppNotification } from "@/types/notifications";

// The header renders a bell for desktop and one for phones (one is hidden by
// CSS, both are mounted). They share this state, so a page load, a push or
// opening a menu asks the API once, not once per bell

type BellState = {
  // null until loaded
  list: AppNotification[] | null;
  // The list's own count; null until loaded (the bell falls back to /me's)
  unread: number | null;
  failed: boolean;
};

const EMPTY: BellState = { list: null, unread: null, failed: false };

let state: BellState = EMPTY;
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function set(next: BellState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Loads the latest notifications. Calls made while one is on its way share it
export function refreshBell(): Promise<void> {
  inflight ??= getLatestNotifications(5, mode)
    .then((result) => {
      if (result.ok) {
        set({ list: result.data.notifications, unread: result.data.unreadCount, failed: false });
      } else {
        set({ ...state, failed: true });
      }
    })
    .catch(() => set({ ...state, failed: true }))
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

// Whose notifications `state` holds: the user, as a person or as the store
let owner: string | null = null;
let mode: AccountMode = "personal";

// Called by every bell as it mounts: loads the list once per user and mode,
// not on each mount (the header remounts between some pages). A push or
// opening the menu refreshes it later
export function loadBellFor(userId: number | string, nextMode: AccountMode) {
  const key = `${userId}:${nextMode}`;
  if (owner === key) return;
  owner = key;
  mode = nextMode;
  inflight = null;
  set(EMPTY);
  void refreshBell();
}

// The unread count the bell last loaded; null until it has
export function getBellUnread(): number | null {
  return state.unread;
}

export function markBellRead(id: AppNotification["id"]) {
  set({
    ...state,
    list: state.list?.map((n) => (n.id === id ? { ...n, read: true } : n)) ?? null,
    unread: state.unread ? state.unread - 1 : state.unread,
  });
}

export function useBellState(): BellState {
  return useSyncExternalStore(subscribe, () => state, () => EMPTY);
}
