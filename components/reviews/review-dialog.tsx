"use client";

import { useTranslations } from "next-intl";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import ReviewForm from "./review-form";

// Rating a completed deal, as a modal
export default function ReviewDialog({
  dealId,
  title,
  open,
  onOpenChange,
}: {
  dealId: number;
  // Who is rated: the store, or a listing's individual seller
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("Reviews.dialog");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white text-foreground">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <ReviewForm dealId={dealId} />
      </DialogContent>
    </Dialog>
  );
}
