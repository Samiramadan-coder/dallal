"use client";

import { toast } from "@/lib/toast";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { ActionResult, FieldErrors } from "@/lib/api/errors";

type Saved = ActionResult<{ message: string | null }>;

// An API message as the error LabeledField shows (react-hook-form's shape)
export function asFieldError(message: string | undefined) {
  return message ? { type: "server", message } : undefined;
}

// Handles what a store settings action answers: the API's message as a
// toast, field errors to the form, an upgrade button when the plan's limit
// is reached, and fresh data on success. Returns whether it worked
export function useStoreAction() {
  const t = useTranslations("Dashboard.storeSettings");
  const router = useRouter();

  return function handle(result: Saved, onFieldErrors?: (errors: FieldErrors) => void) {
    if (result.ok) {
      toast.success(result.data.message ?? t("saved"));
      router.refresh();
      return true;
    }

    if (result.fieldErrors && onFieldErrors) onFieldErrors(result.fieldErrors);
    if (result.code === "plan_limit") {
      toast.error(result.message, {
        action: { label: t("upgrade"), onClick: () => router.push("/dashboard/billing") },
      });
    } else {
      toast.error(result.message);
    }
    return false;
  };
}
