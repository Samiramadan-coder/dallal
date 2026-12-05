"use client";

import { useRef, useState, useTransition } from "react";
import { FileUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "@/i18n/navigation";
import { uploadKycDocument } from "@/lib/kyc-actions";

// The API's limits for POST /v1/kyc/documents
const ACCEPT = "image/jpeg,image/png,application/pdf";
const MAX_BYTES = 5 * 1024 * 1024;

// Status needs_info: the document our team asked for
export default function VerifyDocumentUpload() {
  const t = useTranslations("Verify.document");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function pick(next: File | null) {
    setError(null);
    if (next && !ACCEPT.split(",").includes(next.type)) {
      setError(t("wrongType"));
      next = null;
    } else if (next && next.size > MAX_BYTES) {
      setError(t("tooBig"));
      next = null;
    }
    setFile(next);
    if (!next && inputRef.current) inputRef.current.value = "";
  }

  function submit() {
    if (!file) return;
    startTransition(async () => {
      const formData = new FormData();
      formData.append("file", file);
      const result = await uploadKycDocument(formData);
      if (!result.ok) {
        setError(result.fieldErrors?.file ?? result.message);
        return;
      }
      if (result.data.message) toast.success(result.data.message);
      // Back to manual_review: the page shows "under review"
      router.refresh();
    });
  }

  return (
    <div className="mt-4">
      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-[#d9d3c4] bg-white px-4 py-6 text-center text-sm text-[#4A4840] transition-colors hover:bg-[#f7f4ee]">
        <FileUp className="size-6 text-[#1B6B4A]" aria-hidden />
        <span className="font-semibold text-[#1A1A14]">
          {file ? file.name : t("choose")}
        </span>
        <span className="text-xs text-[#8A8678]">{t("hint")}</span>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          onChange={(event) => pick(event.target.files?.[0] ?? null)}
        />
      </label>

      {error && (
        <p role="alert" className="mt-2 text-sm text-[#B3261E]">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={!file || isPending}
        className="mt-4 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F4A31] px-4 text-sm font-bold text-white transition-colors hover:bg-[#145C3C] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending && <Spinner className="size-4" />}
        {t("send")}
      </button>
    </div>
  );
}
