"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronLeft, Ellipsis } from "lucide-react";

import BlockUserDialog from "@/components/report/block-user-dialog";
import ReportDialog from "@/components/report/report-dialog";
import RequestPhoto from "@/components/sell-requests/photo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "@/i18n/navigation";
import type { ChatMode, ChatThread } from "@/types/chat";

// Where the thread's subject opens: the listing, or the sell request
function subjectHref(thread: ChatThread, mode: ChatMode): string {
  const { type, id } = thread.subject;
  if (type === "listing") return `/listing/${id}`;
  return mode === "store" ? "/dashboard/sell-requests" : `/account/sell-requests/${id}`;
}

// Who it's with, what it's about, and the person's block / report. Back to
// the list on phones, where the two are separate screens
export default function ThreadHeader({
  thread,
  mode,
  name,
  base,
  canAct,
  onChanged,
}: {
  thread: ChatThread;
  mode: ChatMode;
  name: string;
  base: string;
  // A viewer of the store can't block
  canAct: boolean;
  onChanged: () => void;
}) {
  const t = useTranslations("Chat");
  const [dialog, setDialog] = useState<"block" | "report" | null>(null);
  const { subject } = thread;
  const status = t.has(`status.${subject.status}`) ? t(`status.${subject.status}`) : null;

  return (
    <header className="flex items-center gap-3 border-b border-[#efe8db] bg-white px-3 py-3">
      <Link href={base} aria-label={t("back")} className="rounded-lg p-1.5 hover:bg-[#f5f0e8] lg:hidden">
        <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden />
      </Link>

      <RequestPhoto src={thread.with.logo_url ?? subject.cover_url ?? undefined} alt="" className="size-11" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-foreground">{name}</p>
        <Link
          href={subjectHref(thread, mode)}
          className="block truncate text-xs text-muted-foreground hover:text-[#1B6B4A] hover:underline"
        >
          {subject.title}
          {subject.price && ` · ${subject.price.formatted}`}
        </Link>
      </div>
      {status && subject.status !== "active" && (
        <span className="shrink-0 rounded-full bg-[#f5f0e8] px-2.5 py-1 text-[11px] font-bold text-[#4A4840]">{status}</span>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t("menu")}
          className="cursor-pointer rounded-lg p-2 hover:bg-[#f5f0e8]"
        >
          <Ellipsis className="size-5" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {canAct && !thread.blocked_by_me && (
            <DropdownMenuItem onClick={() => setDialog("block")}>{t("block")}</DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => setDialog("report")}>{t("report")}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <BlockUserDialog
        userId={thread.with.user_id}
        name={name}
        mode={mode}
        open={dialog === "block"}
        onOpenChange={(open) => setDialog(open ? "block" : null)}
        onBlocked={onChanged}
      />
      <ReportDialog
        targetType="user"
        targetId={thread.with.user_id}
        open={dialog === "report"}
        onClose={() => setDialog(null)}
      />
    </header>
  );
}
