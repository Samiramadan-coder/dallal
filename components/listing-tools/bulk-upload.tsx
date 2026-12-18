"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";

import { Spinner } from "@/components/ui/spinner";
import { confirmBulkUpload } from "@/lib/listing-bulk-actions";
import type { BulkUpload as Upload } from "@/types/listing";
import UploadForm from "./upload-form";
import UploadStatus from "./upload-status";
import { useUploadPoll } from "./use-upload-poll";

// The whole bulk upload: send a sheet, wait for the API's check, read the
// row errors, create the valid rows, read the report
export default function BulkUpload({
  storeId,
  categories,
  initial,
}: {
  storeId: number;
  categories: { value: string; label: string }[];
  // The upload in the URL, when coming back to it
  initial: Upload | null;
}) {
  const t = useTranslations("ListingTools.status");
  const { upload, setUpload, restoring, slow, checkNow, start, reset } = useUploadPoll(storeId, initial);
  const [isPending, startTransition] = useTransition();

  function confirm() {
    if (!upload) return;
    startTransition(async () => {
      const result = await confirmBulkUpload(upload.id);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      if (result.data.message) toast.success(result.data.message);
      setUpload(result.data.data);
    });
  }

  if (restoring) {
    return (
      <div className="flex justify-center py-8">
        <Spinner />
      </div>
    );
  }
  if (!upload) return <UploadForm categories={categories} onUploaded={start} />;

  return (
    <div aria-live="polite">
      <p className="mb-4 text-xs text-muted-foreground">
        {t("uploadOf", { category: categories.find((c) => c.value === upload.category)?.label ?? upload.category })}
      </p>
      <UploadStatus
        upload={upload}
        pending={isPending}
        slow={slow}
        onCheckNow={checkNow}
        onConfirm={confirm}
        onReset={reset}
      />
    </div>
  );
}
