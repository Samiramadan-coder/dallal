"use client";

import { useEffect, useMemo, useRef } from "react";
import { ImagePlus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";

// The API's limits
const MAX_PHOTOS = 5;
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

// Optional proof. Photos stay in the browser until the report is sent
export default function ReportPhotos({
  photos,
  onChange,
}: {
  photos: File[];
  onChange: (photos: File[]) => void;
}) {
  const t = useTranslations("ListingPage.report.photos");
  const inputRef = useRef<HTMLInputElement>(null);

  const previews = useMemo(() => photos.map((file) => URL.createObjectURL(file)), [photos]);
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  function picked(event: React.ChangeEvent<HTMLInputElement>) {
    const accepted: File[] = [];
    for (const file of Array.from(event.target.files ?? [])) {
      if (!TYPES.includes(file.type)) toast.error(t("wrongType", { name: file.name }));
      else if (file.size > MAX_BYTES) toast.error(t("tooBig", { name: file.name }));
      else accepted.push(file);
    }
    // Lets the same file be picked again
    event.target.value = "";
    if (photos.length + accepted.length > MAX_PHOTOS) toast.error(t("tooMany", { max: MAX_PHOTOS }));
    if (accepted.length) onChange([...photos, ...accepted].slice(0, MAX_PHOTOS));
  }

  return (
    <div>
      <input ref={inputRef} type="file" accept={TYPES.join(",")} multiple onChange={picked} className="hidden" />
      <button
        type="button"
        disabled={photos.length >= MAX_PHOTOS}
        onClick={() => inputRef.current?.click()}
        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#d5e2dc] px-3.5 py-2 text-sm font-semibold text-[#1B6B4A] hover:bg-[#1B6B4A]/5 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <ImagePlus className="size-4" aria-hidden />
        {t("add", { max: MAX_PHOTOS })}
      </button>

      {photos.length > 0 && (
        <ul className="mt-3 grid grid-cols-5 gap-2">
          {photos.map((file, index) => (
            <li key={previews[index]} className="relative aspect-square overflow-hidden rounded-lg border border-[#efe8db]">
              {/* A local preview: next/image can't optimize a blob: URL */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previews[index]} alt={file.name} className="size-full object-cover" />
              <button
                type="button"
                onClick={() => onChange(photos.filter((_, i) => i !== index))}
                aria-label={t("remove", { name: file.name })}
                className="absolute end-0.5 top-0.5 flex size-6 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
