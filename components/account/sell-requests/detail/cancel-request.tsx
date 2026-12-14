"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import ConfirmDialog from "@/components/account/confirm-dialog";
import { cancelSellRequest } from "@/lib/sell-request-actions";
import { useAccountAction } from "@/components/account/use-account-action";

export default function CancelRequest({ requestId }: { requestId: number }) {
  const t = useTranslations("Account.sellRequests.cancel");
  const [open, setOpen] = useState(false);
  const { pending, run } = useAccountAction();

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="cursor-pointer text-sm font-bold text-destructive hover:underline"
      >
        {t("button")}
      </button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={t("title")}
        body={t("body")}
        cancel={t("keep")}
        confirm={t("confirm")}
        pending={pending}
        destructive
        onConfirm={() => run(() => cancelSellRequest(requestId), () => setOpen(false))}
      />
    </div>
  );
}
