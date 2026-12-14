"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

// "Are you sure?" before an action. Stays open while it runs
export default function ConfirmDialog({
  open,
  onOpenChange,
  title,
  body,
  cancel,
  confirm,
  onConfirm,
  pending,
  destructive = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  body: string;
  cancel: string;
  confirm: string;
  onConfirm: () => void;
  pending: boolean;
  destructive?: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent showCloseButton={false} className="rounded-2xl bg-white p-6 ring-0 sm:max-w-sm">
        <div>
          <DialogTitle className="text-lg font-bold text-foreground ltr:font-playfair">{title}</DialogTitle>
          <DialogDescription className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</DialogDescription>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <DialogClose
            disabled={pending}
            className="h-11 cursor-pointer rounded-xl border border-[rgba(27,107,74,0.18)] text-sm font-bold text-foreground transition-colors hover:bg-[#F5F0E8] disabled:opacity-50"
          >
            {cancel}
          </DialogClose>
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            className={cn(
              "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60",
              destructive ? "bg-destructive" : "bg-[#1B6B4A]",
            )}
          >
            {pending && <Spinner className="size-3.5" />}
            {confirm}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
