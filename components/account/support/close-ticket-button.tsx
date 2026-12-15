"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import ConfirmDialog from "@/components/account/confirm-dialog";
import { useRouter } from "@/i18n/navigation";
import { closeTicket } from "@/lib/support-actions";

export default function CloseTicketButton({ ticketId }: { ticketId: number }) {
  const t = useTranslations("Support.ticket.close");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      const result = await closeTicket(ticketId);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(result.data.message ?? t("done"));
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="h-10 cursor-pointer rounded-full border border-[#e2d9c6] bg-white px-5 text-sm font-bold text-foreground transition-colors hover:bg-[#f3ede1]"
      >
        {t("button")}
      </button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={t("title")}
        body={t("body")}
        cancel={t("cancel")}
        confirm={t("confirm")}
        onConfirm={confirm}
        pending={pending}
      />
    </>
  );
}
