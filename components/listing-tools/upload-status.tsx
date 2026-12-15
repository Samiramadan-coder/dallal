"use client";

import { CheckCircle2, CircleAlert } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { Spinner } from "@/components/ui/spinner";
import { alertClass, noticeClass, primaryButton, secondaryButton } from "@/components/listing-form/styles";
import type { BulkUpload, BulkUploadRowError } from "@/types/listing";
import Spin from "@/components/motion/spin";

const MAX_SHOWN = 200;

function RowErrors({ errors }: { errors: BulkUploadRowError[] }) {
  const t = useTranslations("ListingTools.status");
  const shown = errors.slice(0, MAX_SHOWN);
  return (
    <div className="overflow-x-auto rounded-xl border border-[#efe8db]">
      <table className="w-full text-sm">
        <thead className="bg-[#faf7ef] text-start text-xs font-bold uppercase tracking-wide text-[#8A8678]">
          <tr>
            <th scope="col" className="px-3 py-2 text-start">{t("row")}</th>
            <th scope="col" className="px-3 py-2 text-start">{t("sku")}</th>
            <th scope="col" className="px-3 py-2 text-start">{t("problem")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#efe8db]">
          {shown.map((error) => (
            <tr key={`${error.row}-${error.sku}`}>
              <td className="px-3 py-2 align-top font-semibold" dir="ltr">{error.row}</td>
              <td className="px-3 py-2 align-top" dir="ltr">{error.sku ?? "—"}</td>
              <td className="px-3 py-2 align-top text-[#8C1D18]">
                {Object.values(error.errors).flat().join(" ")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {errors.length > MAX_SHOWN && (
        <p className="border-t border-[#efe8db] px-3 py-2 text-xs text-muted-foreground">
          {t("more", { count: errors.length - MAX_SHOWN })}
        </p>
      )}
    </div>
  );
}

// Steps 2 and 3: the API's check of each row (fix the sheet, or create the
// valid rows), then the report. Polled by BulkUpload while it works
export default function UploadStatus({
  upload,
  pending,
  slow,
  onCheckNow,
  onConfirm,
  onReset,
}: {
  upload: BulkUpload;
  pending: boolean;
  // Still working after a long while: the queue is slow
  slow: boolean;
  onCheckNow: () => void;
  onConfirm: () => void;
  onReset: () => void;
}) {
  const t = useTranslations("ListingTools.status");
  const format = useFormatter();
  const invalid = upload.total_rows - upload.valid_rows;
  const startOver = (
    <button type="button" onClick={onReset} disabled={pending} className={cn(secondaryButton, "sm:flex-none sm:px-6")}>
      {t("startOver")}
    </button>
  );

  if (upload.status === "validating" || upload.status === "processing") {
    return (
      <div role="status" className="flex items-center gap-3 rounded-xl bg-[#faf7ef] p-5">
        <Spin className="size-6 text-[#1B6B4A]" />
        <div>
          <p className="font-semibold">{t(upload.status)}</p>
          <p className="text-sm text-muted-foreground">{t(slow ? "slow" : "keepOpen")}</p>
          {slow && (
            <button
              type="button"
              onClick={onCheckNow}
              className="mt-2 text-sm font-semibold text-[#1B6B4A] underline underline-offset-4"
            >
              {t("checkNow")}
            </button>
          )}
        </div>
      </div>
    );
  }

  if (upload.status === "failed") {
    return (
      <div className="flex flex-col gap-4">
        <p role="alert" className={alertClass}>
          {upload.failure ?? t("failed")}
        </p>
        <div className="flex">{startOver}</div>
      </div>
    );
  }

  if (upload.status === "done") {
    const created = upload.report?.created.length ?? upload.valid_rows;
    const failed = upload.report?.failed ?? [];
    return (
      <div className="flex flex-col gap-4">
        <p className="flex items-center gap-2 font-semibold text-[#1B6B4A]">
          <CheckCircle2 className="size-5" aria-hidden />
          {upload.publish ? t("donePublished", { count: created }) : t("doneDrafts", { count: created })}
        </p>
        {failed.length > 0 && (
          <RowErrors
            errors={failed.map((f) => ({ row: f.row, sku: f.sku, errors: { row: [f.reason] } }))}
          />
        )}
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/dashboard/listings" className={cn(primaryButton, "sm:flex-none sm:px-6")}>
            {t("seeListings")}
          </Link>
          {startOver}
        </div>
      </div>
    );
  }

  // previewed
  return (
    <div className="flex flex-col gap-4">
      <p className="font-semibold">
        {t("checked", {
          valid: format.number(upload.valid_rows),
          total: format.number(upload.total_rows),
        })}
      </p>
      {invalid > 0 && (
        <>
          <p className={cn(noticeClass, "flex items-start gap-2")}>
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            {t("someInvalid", { count: invalid })}
          </p>
          <RowErrors errors={upload.errors} />
        </>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        {upload.valid_rows > 0 && (
          <button type="button" onClick={onConfirm} disabled={pending} className={cn(primaryButton, "sm:flex-none sm:px-6")}>
            {pending && <Spinner className="size-4" />}
            {upload.publish
              ? t("confirmPublish", { count: upload.valid_rows })
              : t("confirmDrafts", { count: upload.valid_rows })}
          </button>
        )}
        {startOver}
      </div>
    </div>
  );
}
