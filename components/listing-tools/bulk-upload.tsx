"use client";

import { useEffect, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { POLL_MS, UPLOAD_PARAM, WORKING } from "@/lib/bulk-upload";
import { confirmBulkUpload, refreshBulkUpload } from "@/lib/listing-bulk-actions";
import type { BulkUpload as Upload } from "@/types/listing";
import UploadForm from "./upload-form";
import UploadStatus from "./upload-status";

// Keeps ?upload={id} in the address without asking the server for the page
// again, so a reload comes back to the same upload
function rememberUpload(id: number | null) {
  const url = new URL(window.location.href);
  if (id === null) url.searchParams.delete(UPLOAD_PARAM);
  else url.searchParams.set(UPLOAD_PARAM, String(id));
  window.history.replaceState(window.history.state, "", url);
}

// The whole bulk upload: send a sheet, wait for the API's check, read the
// row errors, create the valid rows, read the report
export default function BulkUpload({
  categories,
  initial,
}: {
  categories: { value: string; label: string }[];
  // The upload in the URL, when coming back to it
  initial: Upload | null;
}) {
  const t = useTranslations("ListingTools.status");
  const [upload, setUpload] = useState<Upload | null>(initial);
  const [isPending, startTransition] = useTransition();

  // Asks again while the API is still working on it
  const id = upload?.id;
  const working = upload ? WORKING.has(upload.status) : false;
  useEffect(() => {
    if (!id || !working) return;
    const timer = setTimeout(async () => {
      const result = await refreshBulkUpload(id);
      if (!result.ok) {
        // A hiccup: try again on the next tick
        setUpload((current) => (current ? { ...current } : current));
        return;
      }
      if (result.data) setUpload(result.data);
    }, POLL_MS);
    return () => clearTimeout(timer);
  }, [id, working, upload]);

  function started(next: Upload) {
    setUpload(next);
    rememberUpload(next.id);
  }

  function reset() {
    setUpload(null);
    rememberUpload(null);
  }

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

  if (!upload) return <UploadForm categories={categories} onUploaded={started} />;

  return (
    <div aria-live="polite">
      <p className="mb-4 text-xs text-muted-foreground">
        {t("uploadOf", { category: categories.find((c) => c.value === upload.category)?.label ?? upload.category })}
      </p>
      <UploadStatus upload={upload} pending={isPending} onConfirm={confirm} onReset={reset} />
    </div>
  );
}
