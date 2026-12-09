"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import type { ActionResult } from "@/lib/api/errors";

type Copy = { action: string; title: string; body: string; confirm: string };

// A button that asks first, then runs a billing action (cancel, refund,
// remove a card), shows the API's message and reloads the page's data
export default function ConfirmAction({
  copy,
  run,
  danger = false,
  className,
}: {
  copy: Copy;
  run: () => Promise<ActionResult<{ message: string | null }>>;
  danger?: boolean;
  className?: string;
}) {
  const t = useTranslations("Dashboard.billing");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  const confirm = () =>
    start(async () => {
      const res = await run();
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      toast.success(res.data.message || t("done"));
      setOpen(false);
      router.refresh();
    });

  return (
    // Stays open while the request runs
    <Dialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <DialogTrigger
        className={cn(
          "text-sm font-semibold underline-offset-4 hover:underline",
          danger ? "text-destructive" : "text-foreground",
          className,
        )}
      >
        {copy.action}
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="rounded-2xl bg-white p-6 ring-0 sm:max-w-sm">
        <div>
          <DialogTitle className="text-lg font-bold text-foreground">{copy.title}</DialogTitle>
          <DialogDescription className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {copy.body}
          </DialogDescription>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <DialogClose
            disabled={pending}
            className="h-11 rounded-xl border border-[rgba(27,107,74,0.18)] text-sm font-bold text-foreground transition-colors hover:bg-[#F5F0E8] disabled:opacity-50"
          >
            {t("back")}
          </DialogClose>
          <button
            type="button"
            onClick={confirm}
            disabled={pending}
            className={cn(
              "inline-flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-60",
              danger ? "bg-destructive text-white" : "bg-primary text-background",
            )}
          >
            {pending && <Spinner className="size-3.5" />}
            {copy.confirm}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
