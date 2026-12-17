"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";

import { unblockUser } from "@/lib/block-actions";
import { toast } from "@/lib/toast";
import type { ChatMode } from "@/types/chat";

// Instead of the composer, when the user can't send: they blocked the person
// (and can undo it), the person blocked them, or the user is a viewer of the
// store (can read, can't reply)
export default function LockedNotice({
  reason,
  userId,
  mode,
  onChanged,
}: {
  reason: "blockedByMe" | "blockedYou" | "viewerOnly";
  userId: number;
  mode: ChatMode;
  onChanged: () => void;
}) {
  const t = useTranslations("Chat");
  const [pending, startTransition] = useTransition();

  function unblock() {
    startTransition(async () => {
      const result = await unblockUser(userId, mode);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(result.data.message ?? t("unblocked"));
      onChanged();
    });
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#efe8db] bg-[#fbf8f1] px-4 py-3 text-sm text-muted-foreground">
      <p>{t(reason)}</p>
      {reason === "blockedByMe" && (
        <button
          type="button"
          onClick={unblock}
          disabled={pending}
          className="cursor-pointer text-sm font-bold text-[#1B6B4A] hover:underline disabled:opacity-60"
        >
          {t("unblock")}
        </button>
      )}
    </div>
  );
}
