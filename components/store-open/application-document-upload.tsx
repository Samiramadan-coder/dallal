"use client";

import { useRef, useState, useTransition } from "react";
import { FileUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "@/i18n/navigation";
import { sendStoreApplicationDocuments } from "@/lib/store-actions";
import { DOCUMENT_TYPES, MAX_FILE_BYTES } from "@/lib/store-application";

const MAX_FILES = 5;

// Status needs_info with a document request: files[] (1–5) and a note
export default function ApplicationDocumentUpload({
  applicationId,
}: {
  applicationId: number;
}) {
  const t = useTranslations("StoreOpen");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function pick(list: FileList | null) {
    const picked = Array.from(list ?? []);
    if (inputRef.current) inputRef.current.value = "";
    setError(null);

    if (picked.length > MAX_FILES) {
      setError(t("document.tooMany"));
      return;
    }
    if (picked.some((file) => !DOCUMENT_TYPES.includes(file.type))) {
      setError(t("picker.wrongType"));
      return;
    }
    if (picked.some((file) => file.size > MAX_FILE_BYTES)) {
      setError(t("picker.tooBig", { size: MAX_FILE_BYTES / (1024 * 1024) }));
      return;
    }
    setFiles(picked);
  }

  function submit() {
    if (!files.length) return;
    startTransition(async () => {
      const formData = new FormData();
      for (const file of files) formData.append("files[]", file);
      if (note.trim()) formData.append("note", note.trim());

      const result = await sendStoreApplicationDocuments(applicationId, formData);
      if (!result.ok) {
        const fieldErrors = result.fieldErrors ?? {};
        const fileError = Object.entries(fieldErrors).find(([key]) =>
          key.startsWith("files"),
        )?.[1];
        setError(fileError ?? fieldErrors.note ?? result.message);
        return;
      }
      if (result.data.message) toast.success(result.data.message);
      // Back to under_review: the page says so, at the top
      window.scrollTo({ top: 0, behavior: "smooth" });
      router.refresh();
    });
  }

  return (
    <div className="mt-4 space-y-4">
      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-[#d9d3c4] bg-white px-4 py-6 text-center text-sm text-[#4A4840] transition-colors hover:bg-[#f7f4ee] has-focus-visible:ring-2 has-focus-visible:ring-[#1B6B4A]/30">
        <FileUp className="size-6 text-[#1B6B4A]" aria-hidden />
        <span className="font-semibold text-[#1A1A14]">
          {files.length
            ? files.map((file) => file.name).join(", ")
            : t("document.choose")}
        </span>
        <span className="text-xs text-[#8A8678]">{t("document.hint")}</span>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={DOCUMENT_TYPES.join(",")}
          className="sr-only"
          onChange={(event) => pick(event.target.files)}
        />
      </label>

      <div>
        <label
          htmlFor="document-note"
          className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground"
        >
          {t("document.note")}
        </label>
        <Textarea
          id="document-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          className="mt-2 rounded-xl border-[#dbe7e1] bg-white"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-[#B3261E]">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={!files.length || isPending}
        className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F4A31] px-4 text-sm font-bold text-white transition-colors hover:bg-[#145C3C] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending && <Spinner className="size-4" />}
        {t("document.send")}
      </button>
    </div>
  );
}
