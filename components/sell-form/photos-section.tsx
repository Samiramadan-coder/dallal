"use client";

import { useEffect, useMemo, useRef } from "react";
import { Camera, Images, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { checkMediaFile } from "@/lib/listing-form/media";
import { cn } from "@/lib/utils";
import { MAX_SELL_PHOTOS } from "@/lib/sell-form/fields";
import { alertClass, secondaryButton } from "@/components/listing-form/styles";
import Appear from "@/components/motion/appear";
import { EASE } from "@/components/motion/reveal";
import FormSection from "./form-section";

const PHOTO_ACCEPT = "image/jpeg,image/png,image/webp";

// A key per picked file that lasts while it stays, so adding one doesn't
// replay the others (preview URLs are made again on every change)
const fileKeys = new WeakMap<File, number>();
let nextKey = 0;
function keyOf(file: File): number {
  if (!fileKeys.has(file)) fileKeys.set(file, nextKey++);
  return fileKeys.get(file)!;
}

// Photos stay in the browser until the request is sent with them
export default function PhotosSection({
  photos,
  onChange,
  error,
}: {
  photos: File[];
  onChange: (photos: File[]) => void;
  error: string | null;
}) {
  const t = useTranslations("Sell.form.photos");
  const tMedia = useTranslations("ListingForm.photos");
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const previews = useMemo(
    () => photos.map((file) => URL.createObjectURL(file)),
    [photos],
  );
  useEffect(
    () => () => previews.forEach((url) => URL.revokeObjectURL(url)),
    [previews],
  );

  const full = photos.length >= MAX_SELL_PHOTOS;

  function add(files: File[]) {
    const accepted: File[] = [];
    for (const file of files) {
      // Videos aren't accepted here
      const problem = file.type.startsWith("video/")
        ? "wrongType"
        : checkMediaFile(file, false);
      if (problem === "photoTooBig")
        toast.error(tMedia(problem, { name: file.name }));
      else if (problem) toast.error(t("wrongType", { name: file.name }));
      else accepted.push(file);
    }
    if (photos.length + accepted.length > MAX_SELL_PHOTOS)
      toast.error(t("tooMany", { max: MAX_SELL_PHOTOS }));
    if (accepted.length)
      onChange([...photos, ...accepted].slice(0, MAX_SELL_PHOTOS));
  }

  const picked = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    // Lets the same file be picked again
    event.target.value = "";
    add(files);
  };

  return (
    <FormSection title={t("title")} description={t("description")}>
      <input
        ref={cameraRef}
        type="file"
        accept={PHOTO_ACCEPT}
        capture="environment"
        onChange={picked}
        className="hidden"
      />
      <input
        ref={galleryRef}
        type="file"
        accept={PHOTO_ACCEPT}
        multiple
        onChange={picked}
        className="hidden"
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={full}
          onClick={() => cameraRef.current?.click()}
          className={cn(secondaryButton, "flex-none sm:flex-1")}
        >
          <Camera className="size-4" aria-hidden />
          {t("camera")}
        </button>
        <button
          type="button"
          disabled={full}
          onClick={() => galleryRef.current?.click()}
          className={cn(secondaryButton, "flex-none sm:flex-1")}
        >
          <Images className="size-4" aria-hidden />
          {t("gallery")}
        </button>
      </div>

      {photos.length > 0 && (
        <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
          <AnimatePresence initial={false} mode="popLayout">
            {photos.map((file, index) => (
              <motion.li
                key={keyOf(file)}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.25, ease: EASE }}
                className="relative aspect-square overflow-hidden rounded-xl border border-[#efe8db]"
              >
                {/* A local preview: next/image can't optimize a blob: URL */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previews[index]}
                  alt={file.name}
                  className="size-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => onChange(photos.filter((_, i) => i !== index))}
                  aria-label={t("remove", { name: file.name })}
                  className="absolute inset-e-1 top-1 flex size-7 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <p className="mt-3 text-xs text-[#8A8678]" aria-live="polite">
        {t("count", { count: photos.length, max: MAX_SELL_PHOTOS })}
      </p>
      <Appear show={!!error} className="pt-3">
        {error && (
          <p role="alert" className={alertClass}>
            {error}
          </p>
        )}
      </Appear>
    </FormSection>
  );
}
