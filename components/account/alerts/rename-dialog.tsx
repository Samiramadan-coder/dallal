"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";

// Mount it only while open, so the field starts from the current name
export default function RenameDialog({
  name,
  pending,
  onSubmit,
  onClose,
}: {
  name: string;
  pending: boolean;
  onSubmit: (name: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations("Account.pages.alerts");
  const [value, setValue] = useState(name);

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="bg-white text-foreground">
        <DialogHeader>
          <DialogTitle>{t("rename")}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (value.trim()) onSubmit(value);
          }}
          className="flex flex-col gap-4"
        >
          <label className="flex flex-col gap-1.5 text-xs font-semibold">
            {t("name")}
            <input
              required
              maxLength={80}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="rounded-lg border border-[rgba(27,107,74,0.2)] bg-white px-3 py-2 text-sm font-normal focus:border-[#1B6B4A] focus:outline-none"
            />
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#e2d9c6] px-4 py-2 text-sm font-semibold"
            >
              {t("cancel")}
            </button>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B6B4A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {pending && <Spinner />}
              {t("save")}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
