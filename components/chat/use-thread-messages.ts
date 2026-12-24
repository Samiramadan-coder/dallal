"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useRouter } from "@/i18n/navigation";
import { markRead, pollMessages } from "@/lib/chat-actions";
import { CHAT_ARRIVED_EVENT } from "@/lib/notification-link";
import { toast } from "@/lib/toast";
import type { ChatMessage, ChatMessagePage, ChatMode } from "@/types/chat";

// Until the realtime provider is on (POST /broadcasting/auth), the open thread
// asks for what's new with after_id: right away when the header's poller
// (UnreadPoller) sees a new message, and now and then for the rest (blocked,
// a deal notice). Each ask costs 2 API calls out of about 60 a minute
const POLL_MS = 30_000;

// Oldest first, once each
function merge(list: ChatMessage[], extra: ChatMessage[]): ChatMessage[] {
  const byId = new Map(list.map((message) => [message.id, message]));
  for (const message of extra) byId.set(message.id, message);
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

// The messages of one open thread: new ones arrive by polling, older ones on
// request, and the other side's are marked read as they show
export function useThreadMessages({ mode, initial }: { mode: ChatMode; initial: ChatMessagePage }) {
  const router = useRouter();
  const threadId = initial.thread.id;
  const [thread, setThread] = useState(initial.thread);
  const [messages, setMessages] = useState(initial.data);
  const [hasMore, setHasMore] = useState(initial.has_more);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const latest = useRef(messages);
  const busy = useRef(false);

  useEffect(() => {
    latest.current = messages;
  }, [messages]);

  // The sidebar's badge and the thread list read it from the server
  const read = useCallback(async () => {
    const result = await markRead(threadId, mode);
    if (result.ok) router.refresh();
  }, [threadId, mode, router]);

  const sync = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const after_id = latest.current.at(-1)?.id ?? 0;
      const result = await pollMessages(threadId, mode, { after_id });
      if (!result.ok) return;
      // Blocked, unblocked, a notice that came with the deal
      setThread(result.data.thread);
      if (result.data.data.length === 0) return;
      setMessages((list) => merge(list, result.data.data));
      if (result.data.data.some((message) => !message.mine)) void read();
    } finally {
      busy.current = false;
    }
  }, [threadId, mode, read]);

  useEffect(() => {
    if (initial.thread.unread > 0) void read();
    // Only when the thread opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") void sync();
    };
    const timer = setInterval(tick, POLL_MS);
    document.addEventListener("visibilitychange", tick);
    // A chat push arrived: don't wait for the next tick
    window.addEventListener(CHAT_ARRIVED_EVENT, tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener(CHAT_ARRIVED_EVENT, tick);
    };
  }, [sync]);

  async function loadOlder() {
    const first = latest.current[0]?.id;
    if (!first || loadingOlder) return;
    setLoadingOlder(true);
    const result = await pollMessages(threadId, mode, { before_id: first });
    setLoadingOlder(false);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    setMessages((list) => merge(list, result.data.data));
    setHasMore(result.data.has_more);
  }

  // What the user just sent. The thread list (from the server) then shows it
  // as the last message and moves the thread to the top
  const add = useCallback(
    (message: ChatMessage) => {
      setMessages((list) => merge(list, [message]));
      router.refresh();
    },
    [router],
  );

  return { thread, messages, hasMore, loadingOlder, loadOlder, add, sync };
}
