"use client";

import { toast } from "@/lib/toast";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";
import type { ActionResult } from "@/lib/api/errors";
import type { ListingMode } from "@/types/listing";

// Handles what a listing action answers: the API's message as a toast, an
// upgrade button on a store's plan limit, and fresh counts and rows on
// success. Returns whether it worked
export function useListingResult(mode: ListingMode) {
  const t = useTranslations("MyListings");
  const router = useRouter();

  return function handle(result: ActionResult<{ message: string | null }>): boolean {
    if (result.ok) {
      toast.success(result.data.message ?? t("saved"));
      router.refresh();
      return true;
    }

    if (result.code === "plan_limit" && mode === "store") {
      toast.error(result.message, {
        action: { label: t("upgrade"), onClick: () => router.push("/dashboard/billing") },
      });
    } else {
      toast.error(result.message);
    }
    return false;
  };
}
