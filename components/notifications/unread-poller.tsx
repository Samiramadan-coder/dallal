"use client";

import { useEffect, useRef } from "react";

import { getBellUnread, refreshBell } from "@/components/shared/header/bell-store";
import { useAccountMode } from "@/hooks/use-account-mode";
import { usePathname, useRouter } from "@/i18n/navigation";
import { CHAT_ARRIVED_EVENT } from "@/lib/notification-link";
import { getUnreadCounts, type UnreadSnapshot } from "@/lib/unread-actions";
import { useUser } from "@/providers/user-data";
import type { User } from "@/types/global";

// The chat has no realtime and a push may never come (not allowed, not sent
// for chats), so the header's counts are asked again while the tab is in
// view. A poll costs up to 2 API calls and the API allows about 60 a minute,
// shared with everything else the page does: keep this slow
const POLL_MS = 10_000;

// Every tab of the site hears the poll's answer on this channel, and the last
// poll's time and mode are kept under this key, so only one tab asks
const CHANNEL = "dallal:unread";
const CLAIM_KEY = "dallal:unread-poll";

type Broadcast = { mode: string; data: UnreadSnapshot };

type Claim = { at: number; mode: string; data?: UnreadSnapshot };

function readClaim(): Claim | null {
  try {
    return JSON.parse(localStorage.getItem(CLAIM_KEY) ?? "null") as Claim | null;
  } catch {
    return null;
  }
}

// Whether this tab should ask now: no tab asked for this mode in the last
// interval. Claims the turn when it should. Without storage every tab asks
function claimPoll(mode: string): boolean {
  try {
    const now = Date.now();
    const claim = readClaim();
    // A little under the interval, so the tab that asked last keeps its turn
    if (claim && claim.mode === mode && now - claim.at < POLL_MS - 1000) return false;
    localStorage.setItem(CLAIM_KEY, JSON.stringify({ at: now, mode }));
    return true;
  } catch {
    return true;
  }
}

// Keeps the answer with the claim, so a tab opened (or a page reloaded) right
// after a poll shows the counts at once instead of waiting for the next one
function saveAnswer(mode: string, data: UnreadSnapshot) {
  try {
    localStorage.setItem(CLAIM_KEY, JSON.stringify({ at: readClaim()?.at ?? Date.now(), mode, data } satisfies Claim));
  } catch {
    // No storage: the other tabs still hear the broadcast
  }
}

type Counts = { messages: number; notifications?: number };

const messagesOf = (s: { unread_counts: Counts; store_unread_counts: Counts | null }) => [
  s.unread_counts.messages,
  s.store_unread_counts?.messages ?? 0,
];

// The same user when nothing changed, so the page doesn't render for nothing.
// A notifications count the poll didn't ask for keeps the user's
function withCounts(user: User, s: UnreadSnapshot): User {
  const person = {
    messages: s.unread_counts.messages,
    notifications: s.unread_counts.notifications ?? user.unread_counts.notifications,
  };
  const store = s.store_unread_counts
    ? {
        messages: s.store_unread_counts.messages,
        notifications: s.store_unread_counts.notifications ?? user.store_unread_counts?.notifications,
      }
    : null;
  const same =
    person.messages === user.unread_counts.messages &&
    person.notifications === user.unread_counts.notifications &&
    store?.messages === user.store_unread_counts?.messages &&
    store?.notifications === user.store_unread_counts?.notifications &&
    (store === null) === (user.store_unread_counts === null);
  return same ? user : { ...user, unread_counts: person, store_unread_counts: store };
}

export default function UnreadPoller() {
  const { user, setUser } = useUser();
  const { mode } = useAccountMode();
  const router = useRouter();
  const pathname = usePathname();
  // The last answer, per mode
  const last = useRef<{ mode: string; data: UnreadSnapshot } | null>(null);

  // Read by the timer, so it starts once and never restarts on a render
  const latest = useRef({ mode, pathname, router, setUser });
  useEffect(() => {
    latest.current = { mode, pathname, router, setUser };
  });

  // A page refresh brings the session's counts back, which don't split the
  // person's messages from the store's: keep the poll's until the next one
  useEffect(() => {
    const snapshot = last.current?.data;
    if (user && snapshot && user.store_unread_counts === null && snapshot.store_unread_counts) {
      setUser((u) => (u ? withCounts(u, snapshot) : u));
    }
  }, [user, setUser]);

  useEffect(() => {
    let busy = false;
    // Set on unmount: a poll still in flight then must not post or apply
    let closed = false;
    // Tabs share one poll: the one that asks tells the others the answer
    const channel = "BroadcastChannel" in window ? new BroadcastChannel(CHANNEL) : null;

    // An answer, from this tab's poll or another tab's
    function apply(asked: string, next: UnreadSnapshot) {
      const now = latest.current;
      // Another mode's counts (or the mode changed on the way): not ours
      if (now.mode !== asked) return;
      const before = last.current?.mode === asked ? last.current.data : null;
      last.current = { mode: asked, data: next };

      now.setUser((u) => (u ? withCounts(u, next) : u));
      // A new or read notification: the bell reloads its list. With no
      // earlier answer (a tab that only heard another's), compare with what
      // the bell holds
      // (A poll without the count, see getUnreadCounts, leaves the bell alone)
      const bell = before ? before.notifications : getBellUnread();
      if (next.notifications !== undefined && bell != null && next.notifications !== bell) void refreshBell();
      // First answer in this mode: nothing to compare the messages with yet
      if (!before) return;

      const [personalBefore, storeBefore] = messagesOf(before);
      const [personalNow, storeNow] = messagesOf(next);
      if (personalNow > personalBefore || storeNow > storeBefore) {
        // The open thread fetches the new message now
        window.dispatchEvent(new Event(CHAT_ARRIVED_EVENT));
        // The inbox list is rendered on the server: read it again
        if (now.pathname.endsWith("/messages")) now.router.refresh();
      }
    }

    async function check() {
      if (busy || document.visibilityState !== "visible") return;
      const asked = latest.current.mode;
      // Another tab in view asked a moment ago: its answer comes by the channel
      if (!claimPoll(asked)) {
        // Not our turn. A tab with no answer yet takes the last one stored
        const claim = readClaim();
        if (claim?.data && claim.mode === asked && last.current?.mode !== asked) apply(asked, claim.data);
        return;
      }
      busy = true;
      try {
        const result = await getUnreadCounts(asked);
        if (!result.ok || closed) return;
        saveAnswer(asked, result.data);
        channel?.postMessage({ mode: asked, data: result.data } satisfies Broadcast);
        apply(asked, result.data);
      } finally {
        busy = false;
      }
    }

    function onBroadcast(event: MessageEvent<Broadcast>) {
      if (event.data?.data) apply(event.data.mode, event.data.data);
    }

    channel?.addEventListener("message", onBroadcast);
    void check();
    const timer = setInterval(check, POLL_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      closed = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      channel?.removeEventListener("message", onBroadcast);
      channel?.close();
    };
  }, []);

  return null;
}
