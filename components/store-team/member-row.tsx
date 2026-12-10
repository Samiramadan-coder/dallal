"use client";

import { useFormatter, useTranslations } from "next-intl";
import { LogOut, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TeamMember } from "@/types/my-store";

const small =
  "inline-flex items-center gap-1.5 rounded-lg border border-[#e2d9c6] bg-white px-2.5 py-1.5 text-xs font-semibold hover:bg-[#f3ede1]";

// One member: their name in chats, role, and invited / active. The owner
// edits or removes them; a member can leave from their own row
export default function MemberRow({ member, isOwner, isMe, onEdit, onRemove }: {
  member: TeamMember;
  isOwner: boolean;
  isMe: boolean;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const t = useTranslations("Dashboard.team");
  const format = useFormatter();
  const invited = member.status === "invited";
  const date = (value: string) => format.dateTime(new Date(value), { dateStyle: "medium" });

  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-semibold">
          <span className="truncate">{member.user.name}</span>
          {isMe && (
            <span className="rounded-full bg-[#F8F4EA] px-2 py-0.5 text-[11px] font-bold text-[#8B6914]">
              {t("you")}
            </span>
          )}
        </p>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">{member.display_name}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {member.accepted_at
            ? t("joinedOn", { date: date(member.accepted_at) })
            : t("invitedOn", { date: date(member.invited_at) })}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[#e8f2ec] px-2.5 py-1 text-xs font-bold text-[#1B6B4A]">
          {member.role_label}
        </span>
        <span
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-bold",
            invited ? "bg-[#fbf5e6] text-[#8B6914]" : "bg-[#F2EEE6] text-foreground/70",
          )}
        >
          {invited ? t("status.invited") : t("status.active")}
        </span>

        {isOwner && (
          <>
            {!invited && (
              <button type="button" className={small} onClick={onEdit}>
                <Pencil className="size-3.5" />
                {t("edit")}
              </button>
            )}
            <button type="button" className={cn(small, "text-[#B3261E]")} onClick={onRemove}>
              <Trash2 className="size-3.5" />
              {invited ? t("cancelInvite") : t("remove")}
            </button>
          </>
        )}
        {!isOwner && isMe && (
          <button type="button" className={cn(small, "text-[#B3261E]")} onClick={onRemove}>
            <LogOut className="size-3.5" />
            {t("leave")}
          </button>
        )}
      </div>
    </li>
  );
}
