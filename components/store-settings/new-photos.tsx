"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { IMAGE_TYPES, MAX_FILE_BYTES } from "@/lib/store-application";
import type { PhotoKind } from "@/types/store-page";
import OptionSelect from "./option-select";

export type NewPhoto = { file: File; kind: PhotoKind };

const MAX_NEW = 8;

function Preview({ file }: { file: File }) {
  const url = useMemo(() => URL.createObjectURL(file), [file]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  // A local blob URL: next/image can't optimise it
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="" className="size-full object-cover" />;
}

// Photos picked to upload, each marked inside or outside the shop
export default function NewPhotos({
  photos,
  onChange,
}: {
  photos: NewPhoto[];
  onChange: (photos: NewPhoto[]) => void;
}) {
  const t = useTranslations("Dashboard.storeSettings.media");
  const tPicker = useTranslations("StoreOpen.picker");
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const size = Math.round(MAX_FILE_BYTES / (1024 * 1024));

  function pick(files: FileList | null) {
    const picked = [...(files ?? [])];
    const bad = picked.find((f) => !IMAGE_TYPES.includes(f.type) || f.size > MAX_FILE_BYTES);
    setError(
      bad
        ? IMAGE_TYPES.includes(bad.type)
          ? tPicker("tooBig", { size })
          : tPicker("wrongType")
        : null,
    );
    const ok = picked.filter((f) => f !== bad && IMAGE_TYPES.includes(f.type) && f.size <= MAX_FILE_BYTES);
    onChange([...photos, ...ok.map((file) => ({ file, kind: "inside" as const }))].slice(0, MAX_NEW));
  }

  return (
    <div className="mt-3">
      {photos.length > 0 && (
        <ul className="mb-3 grid gap-3 sm:grid-cols-2">
          {photos.map((photo, i) => (
            <li key={`${photo.file.name}-${i}`} className="flex items-center gap-3 rounded-xl border border-[#efe8db] p-2">
              <span className="size-14 shrink-0 overflow-hidden rounded-lg bg-[#F2EEE6]">
                <Preview file={photo.file} />
              </span>
              <OptionSelect
                ariaLabel={t("photoKind")}
                value={photo.kind}
                onChange={(kind) =>
                  onChange(photos.map((p, j) => (j === i ? { ...p, kind: kind as PhotoKind } : p)))
                }
                options={[
                  { value: "inside", label: t("kind.inside") },
                  { value: "outside", label: t("kind.outside") },
                ]}
                className="h-9 min-w-0 flex-1 rounded-lg border-[#dbe7e1] bg-white px-2 text-sm data-[size=default]:h-9"
              />
              <button
                type="button"
                aria-label={t("removePhoto")}
                onClick={() => onChange(photos.filter((_, j) => j !== i))}
                className="rounded-full p-1.5 text-muted-foreground hover:bg-black/5"
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {photos.length < MAX_NEW && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-dashed border-[#d9d3c4] bg-[#faf7ef] px-4 text-sm font-semibold text-[#1B6B4A] hover:bg-[#f4efe1]"
        >
          <ImagePlus className="size-4" />
          {t("addPhotos")}
        </button>
      )}
      <p className="mt-1.5 text-xs text-muted-foreground">{tPicker("imageHint", { size })}</p>
      {error && (
        <p role="alert" className="mt-1 text-[13px] text-[#B3261E]">
          {error}
        </p>
      )}
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={IMAGE_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          pick(e.currentTarget.files);
          e.currentTarget.value = "";
        }}
      />
    </div>
  );
}
