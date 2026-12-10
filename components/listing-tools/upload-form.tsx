"use client";

import { useState, useTransition } from "react";
import { Download, FileSpreadsheet, FolderArchive } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { labelClass } from "@/components/account/profile/styles";
import { SelectInput } from "@/components/listing-form/choice-inputs";
import { alertClass, hintClass, primaryButton } from "@/components/listing-form/styles";
import { checkBulkFiles, MAX_ROWS, SHEET_ACCEPT, ZIP_ACCEPT } from "@/lib/bulk-upload";
import { uploadBulkListings } from "@/lib/listing-bulk-actions";
import type { BulkUpload } from "@/types/listing";

const link =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-[#d5e2dc] bg-white px-3 text-sm font-semibold text-[#1A1A14] hover:bg-[#f4f8f6]";

function FilePick({
  id,
  label,
  hint,
  accept,
  file,
  icon: Icon,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  accept: string;
  file: File | null;
  icon: typeof FileSpreadsheet;
  onChange: (file: File | null) => void;
}) {
  const t = useTranslations("ListingTools.upload");
  return (
    <div>
      <p id={`${id}-label`} className={labelClass}>
        {label}
      </p>
      <label
        className="mt-2 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#d9d3c4] bg-[#faf7ef] p-4 has-focus-visible:ring-2 has-focus-visible:ring-[#1B6B4A]/30"
      >
        <Icon className="size-6 shrink-0 text-[#8a6d1f]" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-[#1A1A14]">{file ? file.name : t("choose")}</span>
          <span className={cn(hintClass, "block")}>{hint}</span>
        </span>
        <input
          id={id}
          type="file"
          accept={accept}
          aria-labelledby={`${id}-label`}
          className="sr-only"
          onChange={(event) => {
            onChange(event.target.files?.[0] ?? null);
            event.target.value = "";
          }}
        />
      </label>
      {file && (
        <button type="button" onClick={() => onChange(null)} className="mt-1 text-xs font-semibold text-[#B3261E] hover:underline">
          {t("removeFile")}
        </button>
      )}
    </div>
  );
}

// Step 1: the category, its template, the filled-in sheet and an optional
// zip of photos named after each row's SKU. Sent as one upload; the API
// then checks the rows in the background
export default function UploadForm({
  categories,
  onUploaded,
}: {
  // The catalog's merchant categories
  categories: { value: string; label: string }[];
  onUploaded: (upload: BulkUpload) => void;
}) {
  const t = useTranslations("ListingTools.upload");
  const [category, setCategory] = useState(categories[0]?.value ?? "");
  const [sheet, setSheet] = useState<File | null>(null);
  const [photos, setPhotos] = useState<File | null>(null);
  const [publish, setPublish] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const template = (format: "xlsx" | "csv") =>
    `/api/listings/bulk-template?${new URLSearchParams({ category, format })}`;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const problem = checkBulkFiles(sheet, photos);
    if (problem) {
      setError(t(`errors.${problem}`));
      return;
    }
    setError(null);

    const formData = new FormData();
    formData.append("category", category);
    formData.append("file", sheet!);
    if (photos) formData.append("photos", photos);
    // Laravel's boolean rule wants 1 / 0
    formData.append("publish", publish ? "1" : "0");

    startTransition(async () => {
      const result = await uploadBulkListings(formData);
      if (!result.ok) {
        const fields = Object.values(result.fieldErrors ?? {});
        setError(fields.length ? fields.join(" ") : result.message);
        return;
      }
      if (result.data.message) toast.success(result.data.message);
      onUploaded(result.data.data);
    });
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <div>
        <label htmlFor="bulk-category" className={labelClass}>
          {t("category")}
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
          <SelectInput
            a11y={{ id: "bulk-category" }}
            name="category"
            value={category}
            options={categories}
            onChange={setCategory}
            className="sm:max-w-xs"
          />
          {/* Plain links: the browser downloads the file */}
          <div className="flex gap-2">
            <a href={template("xlsx")} className={link} download>
              <Download className="size-4" aria-hidden />
              {t("templateXlsx")}
            </a>
            <a href={template("csv")} className={link} download>
              <Download className="size-4" aria-hidden />
              {t("templateCsv")}
            </a>
          </div>
        </div>
        <p className={cn(hintClass, "mt-2")}>{t("templateHint")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FilePick
          id="bulk-sheet"
          label={t("sheet")}
          hint={t("sheetHint", { rows: MAX_ROWS.toLocaleString() })}
          accept={SHEET_ACCEPT}
          file={sheet}
          icon={FileSpreadsheet}
          onChange={setSheet}
        />
        <FilePick
          id="bulk-photos"
          label={t("photos")}
          hint={t("photosHint")}
          accept={ZIP_ACCEPT}
          file={photos}
          icon={FolderArchive}
          onChange={setPhotos}
        />
      </div>

      <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#dbe7e1] bg-white p-4">
        <span>
          <span className="block text-[15px] font-semibold text-[#1A1A14]">{t("publish")}</span>
          <span className={cn(hintClass, "mt-0.5 block")}>{t("publishHint")}</span>
        </span>
        <Switch checked={publish} onCheckedChange={setPublish} className="mt-1 data-checked:bg-[#1B6B4A]" />
      </label>

      {error && (
        <p role="alert" className={alertClass}>
          {error}
        </p>
      )}

      <div className="flex">
        <button type="submit" disabled={isPending || !category} className={cn(primaryButton, "sm:flex-none sm:px-8")}>
          {isPending && <Spinner className="size-4" />}
          {isPending ? t("sending") : t("submit")}
        </button>
      </div>
    </form>
  );
}
