"use client";

import { toast } from "@/lib/toast";
import { Download } from "lucide-react";
import { useTransition } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { requestDataExport } from "@/lib/profile";
import { useUser } from "@/providers/user-data";
import SettingsCard from "./settings-card";

// "Download my data": the API emails the user a copy of their data
export default function DataExport() {
  const t = useTranslations("Settings.dataExport");
  const { user } = useUser();
  const [pending, startTransition] = useTransition();

  const request = () =>
    startTransition(async () => {
      const result = await requestDataExport();
      // A repeat request within minutes fails with the API's "already
      // requested, check your email" message
      if (result.ok) toast.success(result.data.message ?? t("requested"));
      else toast.error(result.message);
    });

  return (
    <SettingsCard
      title={t("title")}
      description={t("description", { email: user?.email ?? "" })}
    >
      <Button
        type="button"
        variant="outline"
        onClick={request}
        disabled={pending}
        className="h-10 rounded-xl border-[#dbe7e1] bg-white px-5 text-sm font-semibold text-[#1B6B4A] hover:bg-[#e8f2ec] hover:text-[#1B6B4A]"
      >
        {pending ? <Spinner /> : <Download className="size-4" />}
        {t("button")}
      </Button>
    </SettingsCard>
  );
}
