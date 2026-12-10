"use client";

import { useRef, useState, useTransition } from "react";
import { ImagePlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import {
  addListingMedia,
  deleteListingMedia,
  reorderListingMedia,
} from "@/lib/listing-media-actions";
import { checkMediaFile, MEDIA_ACCEPT } from "@/lib/listing-form/media";
import { useListingWizard } from "./context";
import MediaTile from "./media-tile";
import { StepHeading } from "./step-header";
import { alertClass, hintClass } from "./styles";

// Step 4. Files go to the saved draft one by one, as soon as they're
// picked; the first photo is the cover. Plan limits are the API's (422)
export default function PhotosStep({ error }: { error: string | null }) {
  const t = useTranslations("ListingForm.photos");
  const { mode, listing, setListing } = useListingWizard();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [isPending, startTransition] = useTransition();
  if (!listing) return null;

  const media = listing.media;
  const busy = uploading > 0 || isPending;
  const hasVideo = media.some((item) => item.kind === "video");

  async function upload(files: File[]) {
    let video = hasVideo;
    for (const file of files) {
      const problem = checkMediaFile(file, video);
      if (problem) {
        toast.error(t(problem, { name: file.name }));
        continue;
      }
      if (file.type.startsWith("video/")) video = true;

      setUploading((count) => count + 1);
      const formData = new FormData();
      formData.append("file", file);
      const result = await addListingMedia(mode, listing!.id, formData);
      setUploading((count) => count - 1);

      if (!result.ok) {
        toast.error(result.message);
        // A plan limit stops the rest too
        if (result.code === "plan_limit") return;
        continue;
      }
      setListing(result.data.listing);
    }
  }

  function run(action: () => ReturnType<typeof deleteListingMedia>) {
    startTransition(async () => {
      const result = await action();
      if (!result.ok) toast.error(result.message);
      else setListing(result.data.listing);
    });
  }

  function move(index: number, by: -1 | 1) {
    const ids = media.map((item) => item.id);
    [ids[index], ids[index + by]] = [ids[index + by], ids[index]];
    run(() => reorderListingMedia(mode, listing!.id, ids));
  }

  return (
    <>
      <StepHeading title={t("title")} description={t("description")} />

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={MEDIA_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          // Lets the same file be picked again
          event.target.value = "";
          void upload(files);
        }}
      />

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label={t("title")}>
        {media.map((item, index) => (
          <MediaTile
            key={item.id}
            media={item}
            isCover={index === media.findIndex((m) => m.kind === "photo")}
            isFirst={index === 0}
            isLast={index === media.length - 1}
            busy={busy}
            onMove={(by) => move(index, by)}
            onRemove={() => run(() => deleteListingMedia(mode, listing.id, item.id))}
          />
        ))}
        <li className="aspect-square">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading > 0}
            className={cn(
              "flex size-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-[#faf7ef] text-sm font-semibold text-[#4A4840] transition-colors hover:bg-[#f5efe1] disabled:cursor-wait",
              error ? "border-[#B3261E]" : "border-[#d9d3c4]",
            )}
          >
            {uploading > 0 ? <Spinner className="size-6" /> : <ImagePlus className="size-6" aria-hidden />}
            {uploading > 0 ? t("uploading", { count: uploading }) : t("add")}
          </button>
        </li>
      </ul>

      <p className={cn(hintClass, "mt-3")}>{t("hint")}</p>
      {error && (
        <p role="alert" className={cn(alertClass, "mt-4")}>
          {error}
        </p>
      )}
    </>
  );
}
