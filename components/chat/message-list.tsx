"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Spinner } from "@/components/ui/spinner";
import type { ChatMessage } from "@/types/chat";

import MessageBubble from "./message-bubble";

// Oldest first, the newest in view. A new message only pulls the view down
// when the reader is already at the bottom (or sent it); loading older ones
// keeps what they were reading where it is
export default function MessageList({
  messages,
  hasMore,
  loadingOlder,
  onLoadOlder,
  onReport,
  offerId,
  offerActions,
}: {
  messages: ChatMessage[];
  hasMore: boolean;
  loadingOlder: boolean;
  onLoadOlder: () => Promise<void>;
  onReport: (messageId: number) => void;
  // The open offer: its moves go under its latest card
  offerId?: number;
  offerActions?: ReactNode;
}) {
  const t = useTranslations("Chat");
  const box = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const keepHeight = useRef<number | null>(null);
  const first = messages[0]?.id;
  const last = messages.at(-1);
  const actionsOn = offerId ? messages.filter((message) => message.offer?.id === offerId).at(-1)?.id : undefined;

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    if (keepHeight.current !== null) {
      el.scrollTop += el.scrollHeight - keepHeight.current;
      keepHeight.current = null;
    } else if (atBottom.current || last?.mine) {
      el.scrollTop = el.scrollHeight;
    }
  }, [first, last?.id, last?.mine]);

  async function older() {
    keepHeight.current = box.current?.scrollHeight ?? null;
    await onLoadOlder();
  }

  return (
    <div
      ref={box}
      onScroll={(event) => {
        const el = event.currentTarget;
        atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
      }}
      className="min-h-0 flex-1 overflow-y-auto px-4 py-4"
    >
      {hasMore && (
        <button
          type="button"
          onClick={older}
          disabled={loadingOlder}
          className="mx-auto mb-4 flex cursor-pointer items-center gap-2 text-xs font-bold text-[#1B6B4A] hover:underline disabled:opacity-60"
        >
          {loadingOlder && <Spinner className="size-3.5" />}
          {t("loadOlder")}
        </button>
      )}
      <ol className="flex flex-col gap-3">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            onReport={onReport}
            footer={message.id === actionsOn ? offerActions : undefined}
          />
        ))}
      </ol>
    </div>
  );
}
