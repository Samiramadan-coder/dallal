"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";

const REASONS = ["fake", "wrongPrice", "prohibited", "scam", "other"] as const;

// Why this listing shouldn't be here. TODO: send it once there is a reports API
export default function ReportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations("ListingPage.report");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    toast(t("soon"));
    setReason("");
    setNote("");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="bg-white text-foreground">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("hint")}</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="flex flex-col gap-4">
          <RadioGroup value={reason} onValueChange={setReason} aria-label={t("title")}>
            {REASONS.map((key) => (
              <label key={key} className="flex cursor-pointer items-center gap-2.5 text-sm">
                <RadioGroupItem value={key} className="border-[#9bb5a8]" />
                {t(`reasons.${key}`)}
              </label>
            ))}
          </RadioGroup>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={500}
            className="border-[#d5e2dc]"
            aria-label={t("note")}
            placeholder={t("note")}
          />
          <button
            type="submit"
            disabled={!reason}
            className="h-11 cursor-pointer rounded-xl bg-[#1B6B4A] text-sm font-bold text-white hover:bg-[#165a3e] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("submit")}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
