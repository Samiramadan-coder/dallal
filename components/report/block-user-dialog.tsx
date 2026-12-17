"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";

import ConfirmDialog from "@/components/account/confirm-dialog";
import { useRouter } from "@/i18n/navigation";
import { blockUser, unblockUser } from "@/lib/block-actions";
import type { ListingMode } from "@/lib/listing-mode";
import { toast } from "@/lib/toast";

// "Block this person?" in a chat. Blocking works both ways and can be undone
// from the toast. mode: who blocks, the user or the store they manage
export default function BlockUserDialog({
  userId,
  name,
  mode = "personal",
  open,
  onOpenChange,
  onBlocked,
}: {
  userId: number;
  name: string;
  mode?: ListingMode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBlocked?: () => void;
}) {
  const t = useTranslations("Block");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  async function undo() {
    const result = await unblockUser(userId, mode);
    if (result.ok) toast.success(result.data.message ?? t("unblocked", { name }));
    else toast.error(result.message);
    router.refresh();
  }

  function block() {
    startTransition(async () => {
      const result = await blockUser(userId, mode);
      // self_block and the rest come with the API's own wording
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      onOpenChange(false);
      toast.success(result.data.message ?? t("blocked", { name }), {
        action: { label: t("undo"), onClick: () => void undo() },
      });
      onBlocked?.();
      router.refresh();
    });
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("title", { name })}
      body={t("body", { name })}
      cancel={t("cancel")}
      confirm={t("confirm")}
      pending={pending}
      onConfirm={block}
      destructive
    />
  );
}
