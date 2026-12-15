"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "@/i18n/navigation";
import { toFormData } from "@/lib/api/form-data";
import { sendReport } from "@/lib/report-actions";
import ReportPhotos from "./report-photos";

// Refusals with their own wording
const KNOWN_ERRORS = ["already_reported", "own_target"] as const;

// The API's reason keys
const REASONS = [
  "fake_stolen",
  "wrong_karat_weight",
  "prohibited_item",
  "scam_price",
  "already_sold",
  "other",
] as const;

// Why this listing shouldn't be here
export default function ReportDialog({
  listingId,
  open,
  onClose,
}: {
  listingId: number;
  open: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("ListingPage.report");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [sending, startSending] = useTransition();
  // "Something else" has to say what
  const needsNote = reason === "other";

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    startSending(async () => {
      const result = await sendReport(
        toFormData({
          target_type: "listing",
          target_id: listingId,
          reason,
          text: note.trim() || undefined,
          photos,
        }),
      );
      if (!result.ok) {
        const known = KNOWN_ERRORS.find((code) => code === result.code);
        setError(
          known ? t(`errors.${known}`) : (Object.values(result.fieldErrors ?? {})[0] ?? result.message),
        );
        return;
      }
      toast.success(result.data.message ?? t("sent"), {
        action: { label: t("viewMine"), onClick: () => router.push("/account/reports") },
      });
      setReason("");
      setNote("");
      setPhotos([]);
      onClose();
    });
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white text-foreground">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("hint")}</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="flex flex-col gap-4">
          <RadioGroup
            value={reason}
            onValueChange={(value) => {
              setReason(value);
              setError(null);
            }}
            aria-label={t("title")}
          >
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
            required={needsNote}
            className="border-[#d5e2dc]"
            aria-label={t(needsNote ? "noteRequired" : "note")}
            placeholder={t(needsNote ? "noteRequired" : "note")}
          />
          <ReportPhotos photos={photos} onChange={setPhotos} />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={!reason || (needsNote && !note.trim()) || sending}
            className="h-11 cursor-pointer rounded-xl bg-[#1B6B4A] text-sm font-bold text-white hover:bg-[#165a3e] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("submit")}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
