"use client";

import { BadgeCheck } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Link } from "@/i18n/navigation";
import { VERIFY_IDENTITY_HREF, type IdentityReason } from "@/lib/kyc";

// Asks a signed-in user without a verified ID to verify first. Opened
// through useIdentityGate(), not rendered directly
export default function VerifyIdentityDialog({
  open,
  onOpenChange,
  reason,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason: IdentityReason;
}) {
  const t = useTranslations("IdentityGate");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* text-foreground: the dialog's default popover text is cream */}
      <DialogContent className="gap-0 bg-card-foreground p-6 text-center text-foreground sm:max-w-115 sm:p-8">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#f3e9cf] text-primary">
          <BadgeCheck className="size-6" aria-hidden />
        </span>

        <DialogTitle className="mt-4 text-2xl font-bold text-[#1A1A14] ltr:font-playfair">
          {t("title")}
        </DialogTitle>
        <DialogDescription className="mt-3 text-sm leading-relaxed text-[#8A8678]">
          {t(`descriptions.${reason}`)}
        </DialogDescription>

        <Link
          href={VERIFY_IDENTITY_HREF}
          onClick={() => onOpenChange(false)}
          className="mt-6 inline-flex h-12 items-center justify-center rounded-xl bg-[#0F4A31] text-sm font-bold text-white transition-colors hover:bg-[#145C3C]"
        >
          {t("verifyNow")}
        </Link>
        <DialogClose className="mx-auto mt-4 cursor-pointer text-xs font-semibold text-[#4A4840] underline underline-offset-2 hover:text-[#1A1A14]">
          {t("notNow")}
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
