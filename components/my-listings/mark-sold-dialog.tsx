"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { cancelClass, controlClass, labelClass, submitClass } from "@/components/account/profile/styles";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// How many were sold (1 by default). It's sold once none is left
export default function MarkSoldDialog({
  open,
  title,
  available,
  pending,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  available: number;
  pending: boolean;
  onConfirm: (quantity: number) => void;
  onClose: () => void;
}) {
  const t = useTranslations("MyListings.markSold");
  const [quantity, setQuantity] = useState("1");
  const amount = Number(quantity);
  const valid = Number.isInteger(amount) && amount >= 1 && amount <= Math.max(available, 1);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="bg-white text-foreground">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{title}</DialogDescription>
        </DialogHeader>

        {available > 1 && (
          <div className="flex flex-col gap-2">
            <label htmlFor="sold-quantity" className={labelClass}>
              {t("quantity", { available })}
            </label>
            <Input
              id="sold-quantity"
              type="number"
              min={1}
              max={available}
              step={1}
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              dir="ltr"
              className={`${controlClass} rtl:text-end`}
            />
          </div>
        )}
        <p className="text-sm text-muted-foreground">
          {available > 1 ? t("partHint") : t("hint")}
        </p>

        <div className="flex justify-end gap-2">
          <Button variant="outline" className={cancelClass} onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button disabled={pending || !valid} onClick={() => onConfirm(amount)} className={submitClass}>
            {pending && <Spinner />}
            {t("confirm")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
