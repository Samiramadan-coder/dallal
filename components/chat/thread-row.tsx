import { getFormatter, getTranslations } from "next-intl/server";

import RequestPhoto from "@/components/sell-requests/photo";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { ChatMode, ChatThread } from "@/types/chat";

const PILLS = {
  offerPending: "border-[#e8d48a] bg-[#fbf0cc] text-[#7a5c00]",
  sold: "border-[#c9d9f0] bg-[#e8f0fb] text-[#2a5a9a]",
  reserved: "border-[#bfdccb] bg-[#e6f2eb] text-[#1B6B4A]",
} as const;

// The state worth showing on the row: the listing is sold or reserved, or the
// last message is an offer waiting for an answer
function pillOf(thread: ChatThread): keyof typeof PILLS | null {
  const { status } = thread.subject;
  if (status === "sold" || status === "reserved") return status;
  const last = thread.last_message;
  if (last?.type === "offer" && last.offer && ["made", "countered"].includes(last.offer.action)) {
    return "offerPending";
  }
  return null;
}

// One thread in the list: the listing's photo, who, when, what about, the
// last message, its state and how many are unread. The open one is marked
export default async function ThreadRow({
  thread,
  mode,
  base,
  active,
}: {
  thread: ChatThread;
  mode: ChatMode;
  base: string;
  active: boolean;
}) {
  const [t, format] = await Promise.all([getTranslations("Chat"), getFormatter()]);
  const last = thread.last_message;
  const name = thread.with.name ?? t(mode === "store" ? "customer" : "seller");
  const pill = pillOf(thread);
  const unread = thread.unread > 0;
  const preview = !last
    ? ""
    : last.type === "image"
      ? t("preview.image")
      : last.type === "location"
        ? t("preview.location")
        : (last.body ?? "");

  return (
    <li className="border-b border-[#efe8db]">
      <Link
        href={`${base}?thread=${thread.id}`}
        aria-current={active ? "true" : undefined}
        className={cn("flex items-center gap-3 px-4 py-3.5 hover:bg-[#f7f4ee]", active && "bg-[rgba(27,107,74,0.06)]")}
      >
        <RequestPhoto
          src={thread.subject.cover_url ?? thread.with.logo_url ?? undefined}
          alt=""
          className="size-12 border border-[#efe8db] bg-white"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate text-sm font-bold text-foreground">{name}</p>
            <time dateTime={thread.last_message_at} className="shrink-0 text-[11px] text-muted-foreground">
              {format.dateTime(new Date(thread.last_message_at), {
                weekday: "short",
                day: "numeric",
                month: "short",
                hour: "numeric",
                minute: "2-digit",
              })}
            </time>
          </div>
          <p className="truncate text-xs text-[#4A4840]">{thread.subject.title}</p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <p className={cn("min-w-0 truncate text-xs", unread ? "font-bold text-foreground" : "text-muted-foreground")}>
              {preview && last?.mine && `${t("you")}: `}
              {preview}
            </p>
            <div className="flex shrink-0 items-center gap-1.5">
              {pill && (
                <span className={cn("rounded-full border px-2.5 py-0.5 text-[11px] font-bold", PILLS[pill])}>
                  {t(`pill.${pill}`)}
                </span>
              )}
              {unread && (
                <span
                  aria-label={t("unread", { count: thread.unread })}
                  className="inline-flex size-6 items-center justify-center rounded-full bg-[#C9A445] text-[11px] font-bold text-[#071E14]"
                >
                  {thread.unread}
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </li>
  );
}
