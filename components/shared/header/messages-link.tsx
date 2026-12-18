"use client";

import { MessageSquare } from "lucide-react";
import { useTranslations } from "next-intl";

import { useAccountMode } from "@/hooks/use-account-mode";
import { Link } from "@/i18n/navigation";
import { useUser } from "@/providers/user-data";

// Header shortcut to the chat inbox, with the unread messages count from /me.
// A chat push refreshes the page data, which brings a new count
export default function MessagesLink() {
  const t = useTranslations("Notifications");
  const { user } = useUser();
  const { mode } = useAccountMode();

  if (!user) return null;

  // The store's chats count on the store, the person's on the person
  const counts = mode === "store" ? user.store_unread_counts : user.unread_counts;
  const unread = counts?.messages ?? 0;
  const label = unread > 0 ? t("messagesUnread", { count: unread }) : t("messages");

  return (
    <Link
      href={mode === "store" ? "/dashboard/messages" : "/account/messages"}
      aria-label={label}
      title={label}
      className="relative flex size-9 items-center justify-center rounded-full text-[rgba(245,240,232,0.75)] outline-none hover:bg-[rgba(201,164,69,0.08)] hover:text-[#C9A445] focus-visible:ring-2 focus-visible:ring-[#C9A445]/50"
    >
      <MessageSquare className="size-4.5" />
      {unread > 0 && (
        <span className="absolute -top-0.5 -inset-e-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C9A445] px-1 text-[10px] font-bold leading-none text-[#0D3525]">
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </Link>
  );
}
