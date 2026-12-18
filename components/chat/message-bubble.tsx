"use client";

import type { ReactNode } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { Flag } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types/chat";

import MessageBody from "./message-body";
import MessageWarnings from "./message-warnings";

// System lines (a notice, the deal moving on) sit in the middle; the rest
// have the user's on one side and the other's on the other
export default function MessageBubble({
  message,
  onReport,
  footer,
}: {
  message: ChatMessage;
  // Only the other side's can be reported
  onReport?: (messageId: number) => void;
  // Under the bubble: the latest offer's moves
  footer?: ReactNode;
}) {
  const t = useTranslations("Chat");
  const format = useFormatter();

  if (message.type === "system") {
    return (
      <li className="mx-auto max-w-[90%] rounded-full bg-[#f5f0e8] px-4 py-1.5 text-center text-xs leading-relaxed text-muted-foreground">
        {message.body}
      </li>
    );
  }

  const { mine } = message;
  const time = format.dateTime(new Date(message.created_at), {
    timeStyle: "short",
  });

  return (
    <li
      className={cn("group flex flex-col", mine ? "items-end" : "items-start")}
    >
      {/* A store member shows the name they chose for chats */}
      {message.sender.type === "store" && message.sender.name && (
        <p className="mb-1 px-1 text-[11px] font-semibold text-muted-foreground">
          {message.sender.name}
        </p>
      )}
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed wrap-break-word",
          mine
            ? "rounded-ee-md bg-[#0F4A31] text-white"
            : "rounded-es-md border border-[#efe8db] bg-white text-foreground",
        )}
      >
        <MessageBody message={message} />
      </div>
      <MessageWarnings warnings={message.warnings} />
      {footer}
      <p className="mt-1 flex items-center gap-2 px-1 text-[11px] text-muted-foreground">
        <time dateTime={message.created_at}>{time}</time>
        {mine && message.read_at && <span>{t("read")}</span>}
        {!mine && onReport && (
          <button
            type="button"
            onClick={() => onReport(message.id)}
            aria-label={t("reportMessage")}
            title={t("reportMessage")}
            className="cursor-pointer opacity-0 hover:text-destructive focus-visible:opacity-100 group-hover:opacity-100 max-lg:opacity-100"
          >
            <Flag className="size-3" aria-hidden />
          </button>
        )}
      </p>
    </li>
  );
}
