"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";
import { useRouter } from "@/i18n/navigation";
import type { ActionResult } from "@/lib/api/errors";

// Runs a change to an alert, then loads the list again
export function useAlertAction() {
  const t = useTranslations("Account.pages.alerts");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<ActionResult>, onDone?: () => void) {
    startTransition(async () => {
      const result = await action().catch(() => null);
      if (!result?.ok) {
        toast.error(result?.message ?? t("error"));
        return;
      }
      onDone?.();
      router.refresh();
    });
  }

  return { pending, run };
}
