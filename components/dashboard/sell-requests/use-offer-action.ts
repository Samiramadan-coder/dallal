"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";

import { useRouter } from "@/i18n/navigation";
import type { ActionResult, FieldErrors } from "@/lib/api/errors";

type Result = ActionResult<{ message: string | null }>;

// The request, the offer or the deal changed meanwhile, so the page is stale
const STALE = ["sell_request_closed", "offer_exists", "offer_not_active", "deal_step"];

// Runs an offer action and shows the API's message, with an upgrade button
// when the plan's monthly offers are used up
export function useOfferAction() {
  const t = useTranslations("Dashboard.storeSettings");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function run(
    action: () => Promise<Result>,
    { done, onFieldErrors }: { done?: () => void; onFieldErrors?: (errors: FieldErrors) => void } = {},
  ) {
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        if (result.data.message) toast.success(result.data.message);
        done?.();
        router.refresh();
        return;
      }

      if (result.fieldErrors) onFieldErrors?.(result.fieldErrors);
      if (result.code === "plan_limit") {
        toast.error(result.message, {
          action: { label: t("upgrade"), onClick: () => router.push("/dashboard/billing") },
        });
      } else {
        toast.error(result.message);
      }
      if (result.code && STALE.includes(result.code)) router.refresh();
    });
  }

  return { pending, run };
}
