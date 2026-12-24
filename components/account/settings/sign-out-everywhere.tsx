"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";
import { useTranslations } from "next-intl";

import ConfirmDialog from "@/components/account/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useSignOut } from "@/hooks/use-sign-out";
import SettingsCard from "./settings-card";

// "Sign out of all devices" (POST /auth/logout-all): every session of the
// account ends, this one too, so it lands on the home page signed out
export default function SignOutEverywhere() {
  const t = useTranslations("Settings.signOutEverywhere");
  const [open, setOpen] = useState(false);
  const [pending, run] = useSignOut(true);

  return (
    <SettingsCard title={t("title")} description={t("description")}>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="h-10 rounded-xl border-[#dbe7e1] bg-white px-5 text-sm font-semibold text-[#1B6B4A] hover:bg-[#e8f2ec] hover:text-[#1B6B4A]"
      >
        <LogOut className="size-4" />
        {t("button")}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={t("confirmTitle")}
        body={t("confirmBody")}
        cancel={t("cancel")}
        confirm={t("button")}
        onConfirm={run}
        pending={pending}
      />
    </SettingsCard>
  );
}
