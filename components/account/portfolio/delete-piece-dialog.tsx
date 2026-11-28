"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { deletePortfolioItem } from "@/lib/portfolio";

// "Remove this piece?" before DELETE /v1/me/portfolio/{id}
export default function DeletePieceDialog({
  open,
  onOpenChange,
  id,
  name,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id: number;
  name: string;
}) {
  const t = useTranslations("Account.portfolio.delete");
  const [pending, setPending] = useState(false);

  const onDelete = async () => {
    setPending(true);
    const result = await deletePortfolioItem(id);
    setPending(false);

    if (result.ok) {
      toast.success(result.data.message || t("success"));
      onOpenChange(false);
      return;
    }
    toast.error(result.message);
  };

  return (
    <Dialog
      open={open}
      // Stays open while the request runs
      onOpenChange={(next) => !pending && onOpenChange(next)}
    >
      <DialogContent
        showCloseButton={false}
        className="rounded-2xl bg-white p-6 ring-0 sm:max-w-sm"
      >
        <span className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <Trash2 className="size-5" />
        </span>
        <div>
          <DialogTitle className="text-lg font-bold text-foreground ltr:font-playfair">
            {t("title")}
          </DialogTitle>
          <DialogDescription className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {t("body", { name })}
          </DialogDescription>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <DialogClose
            disabled={pending}
            className="h-11 rounded-xl border border-[rgba(27,107,74,0.18)] text-sm font-bold text-foreground transition-colors hover:bg-[#F5F0E8] disabled:opacity-50"
          >
            {t("cancel")}
          </DialogClose>
          <button
            type="button"
            onClick={onDelete}
            disabled={pending}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-destructive text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {pending && <Spinner className="size-3.5" />}
            {t("confirm")}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
