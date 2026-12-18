"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";

import { cn } from "@/lib/utils";
import { useRouter } from "@/i18n/navigation";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { controlClass } from "@/components/account/profile/styles";
import { SelectInput } from "@/components/listing-form/choice-inputs";
import ConfirmDialog from "@/components/store-team/confirm-dialog";
import { runBulkAction } from "@/lib/listing-bulk-actions";
import { BULK_ACTIONS, type BulkAction } from "@/types/listing";
import { SelectAll, useBulkSelection } from "./bulk-selection";

// Actions that take an amount: making per gram (live gold), a price or a
// percent change (fixed prices; negative lowers them)
const WITH_VALUE: ReadonlySet<BulkAction> = new Set(["making", "price", "price_percent"]);

// Above the store's listings: select rows, pick an action, apply. The API
// skips listings an action doesn't fit and says why
export default function BulkBar() {
  const t = useTranslations("MyListings.bulk");
  const router = useRouter();
  const { selected, clear } = useBulkSelection();
  const [action, setAction] = useState<BulkAction>("pause");
  const [value, setValue] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();

  const needsValue = WITH_VALUE.has(action);
  const amount = Number(value.replace(",", "."));
  const valid = !needsValue || (value.trim() !== "" && Number.isFinite(amount) && (action === "price_percent" || amount >= 0));
  const count = selected.size;

  function apply() {
    startTransition(async () => {
      const result = await runBulkAction({
        ids: [...selected],
        action,
        value: needsValue ? amount : undefined,
      });
      setConfirming(false);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      const { done, skipped } = result.data.data;
      const reasons = Object.values(skipped ?? {});
      toast.success(result.data.message ?? t("done", { count: done.length }));
      if (reasons.length) {
        toast.warning(t("skipped", { count: reasons.length }), {
          description: [...new Set(reasons)].join(" · "),
        });
      }
      clear();
      setValue("");
      router.refresh();
    });
  }

  return (
    <div className="sticky top-24 z-10 mb-3 flex flex-col gap-3 rounded-2xl border border-[#efe8db] bg-white/95 p-3 shadow-sm backdrop-blur sm:flex-row sm:items-center">
      <div className="flex items-center gap-3">
        <SelectAll />
        <span className="text-sm text-muted-foreground" aria-live="polite">
          {t("selected", { count })}
        </span>
      </div>

      {count > 0 && (
        <div className="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
          <SelectInput
            a11y={{ id: "bulk-action" }}
            name="action"
            value={action}
            options={BULK_ACTIONS.map((key) => ({ value: key, label: t(`actions.${key}`) }))}
            onChange={(next) => setAction(next as BulkAction)}
            className="h-10 w-48 data-[size=default]:h-10"
          />
          {needsValue && (
            <Input
              aria-label={t(`valueLabel.${action}`)}
              placeholder={t(`valueLabel.${action}`)}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              inputMode="decimal"
              dir="ltr"
              className={cn(controlClass, "h-10 w-36 rtl:text-end")}
            />
          )}
          <button
            type="button"
            disabled={isPending || !valid}
            onClick={() => (action === "delete" ? setConfirming(true) : apply())}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60",
              action === "delete" ? "bg-[#B3261E] hover:bg-[#9a2019]" : "bg-[#1B6B4A] hover:bg-[#155a3d]",
            )}
          >
            {isPending && <Spinner />}
            {t("apply")}
          </button>
        </div>
      )}

      <ConfirmDialog
        open={confirming}
        title={t("deleteTitle", { count })}
        description={t("deleteDescription")}
        confirmLabel={t("actions.delete")}
        pending={isPending}
        onConfirm={apply}
        onClose={() => setConfirming(false)}
      />
    </div>
  );
}
