"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, FileText, ImageIcon, Upload, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import {
  DOCUMENT_TYPES,
  IMAGE_TYPES,
  MAX_FILE_BYTES,
  PHOTO_TYPES,
} from "@/lib/store-application";

type FilePickerProps = {
  id: string;
  label: string;
  // "document": a photo or a PDF (licence, letter); "photo": a camera
  // photo (storefront); "image": an existing picture (logo, cover)
  kind: "document" | "photo" | "image";
  value: File | null;
  onChange: (file: File | null) => void;
  // Shown next to the buttons when nothing is picked yet
  hint?: string;
  error?: string;
  // The API's limit for this file
  maxBytes?: number;
  // "wide" for a banner (the cover)
  shape?: "square" | "wide";
};

const TYPES = { document: DOCUMENT_TYPES, photo: PHOTO_TYPES, image: IMAGE_TYPES };

const secondaryButton =
  "inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#d5e2dc] bg-white px-4 text-sm font-bold text-[#1A1A14] transition-colors hover:bg-[#f4f8f6]";
const primaryButton =
  "inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#0F4A31] px-4 text-sm font-bold text-white transition-colors hover:bg-[#145C3C]";

// Object URL of a picked image, revoked when it changes
function usePreview(file: File | null) {
  const url = useMemo(
    () =>
      file && file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
    [file],
  );
  useEffect(() => {
    if (!url) return;
    return () => URL.revokeObjectURL(url);
  }, [url]);
  return url;
}

// "Take photo" opens the camera on phones (a file picker elsewhere);
// "Upload PDF" is for documents only. Checks the API's types and 5 MB limit
export default function FilePicker({
  id,
  label,
  kind,
  value,
  onChange,
  hint,
  error,
  maxBytes = MAX_FILE_BYTES,
  shape = "square",
}: FilePickerProps) {
  const t = useTranslations("StoreOpen.picker");
  const photoRef = useRef<HTMLInputElement>(null);
  const pdfRef = useRef<HTMLInputElement>(null);
  const [pickError, setPickError] = useState<string | null>(null);
  const preview = usePreview(value);

  const accepted = TYPES[kind];
  const size = Math.round(maxBytes / (1024 * 1024));
  const shownError = pickError ?? error;
  const errorId = `${id}-error`;
  const isImage = kind === "image";

  function pick(input: HTMLInputElement) {
    const file = input.files?.[0] ?? null;
    // Lets the same file be picked again after removing it
    input.value = "";
    if (!file) return;

    if (!accepted.includes(file.type)) {
      setPickError(t("wrongType"));
      return;
    }
    if (file.size > maxBytes) {
      setPickError(t("tooBig", { size }));
      return;
    }
    setPickError(null);
    onChange(file);
  }

  return (
    <div>
      <p
        id={`${id}-label`}
        className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground"
      >
        {label}
      </p>

      <div
        role="group"
        aria-labelledby={`${id}-label`}
        aria-describedby={shownError ? errorId : undefined}
        className={cn(
          "mt-2 flex flex-col gap-4 rounded-xl border border-dashed bg-[#faf7ef] p-4 sm:flex-row sm:items-center",
          shownError ? "border-[#B3261E]" : "border-[#d9d3c4]",
        )}
      >
        <div
          className={cn(
            "flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#e8e2d6] bg-white text-[#b5b0a2]",
            shape === "wide" ? "aspect-3/1 w-full sm:w-56" : "size-24 sm:size-28",
          )}
        >
          {preview ? (
            // A local blob URL: next/image can't optimise it
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="size-full object-cover" />
          ) : value ? (
            <FileText className="size-8 text-[#1B6B4A]" aria-hidden />
          ) : kind === "photo" ? (
            <Camera className="size-7" aria-hidden />
          ) : isImage ? (
            <ImageIcon className="size-7" aria-hidden />
          ) : (
            <FileText className="size-7" aria-hidden />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[#1A1A14]">
            {value ? value.name : (hint ?? t("empty"))}
          </p>
          <p className="mt-0.5 text-xs text-[#8A8678]">
            {t(`${kind}Hint`, { size })}
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className={value ? secondaryButton : primaryButton}
              onClick={() => photoRef.current?.click()}
            >
              {isImage ? (
                <Upload className="size-4" aria-hidden />
              ) : (
                <Camera className="size-4" aria-hidden />
              )}
              {value ? t("replace") : isImage ? t("chooseImage") : t("takePhoto")}
            </button>
            {kind === "document" && !value && (
              <button
                type="button"
                className={secondaryButton}
                onClick={() => pdfRef.current?.click()}
              >
                <Upload className="size-4" aria-hidden />
                {t("uploadPdf")}
              </button>
            )}
            {value && (
              <button
                type="button"
                className={secondaryButton}
                onClick={() => {
                  setPickError(null);
                  onChange(null);
                }}
              >
                <X className="size-4" aria-hidden />
                {t("remove")}
              </button>
            )}
          </div>
        </div>

        <input
          ref={photoRef}
          type="file"
          // A replacement may be a PDF too, for documents
          accept={(
            isImage ? IMAGE_TYPES : value && kind === "document" ? DOCUMENT_TYPES : PHOTO_TYPES
          ).join(",")}
          // A logo or cover is an existing picture, not a camera shot
          capture={value || isImage ? undefined : "environment"}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(event) => pick(event.currentTarget)}
        />
        {kind === "document" && (
          <input
            ref={pdfRef}
            type="file"
            accept="application/pdf"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(event) => pick(event.currentTarget)}
          />
        )}
      </div>

      {shownError && (
        <p id={errorId} role="alert" className="mt-2 text-[13px] text-[#B3261E]">
          {shownError}
        </p>
      )}
    </div>
  );
}
