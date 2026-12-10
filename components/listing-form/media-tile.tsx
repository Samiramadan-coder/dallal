"use client";

import type { DragEvent } from "react";
import { ArrowLeft, ArrowRight, Play, Star, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { mediaUrl } from "@/lib/listing-media";
import type { ListingMedia } from "@/types/listing";

const iconButton =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-lg bg-white/90 text-[#1A1A14] shadow-sm transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40";

type DragProps = {
  draggable: boolean;
  onDragStart: (event: DragEvent) => void;
  onDragOver: (event: DragEvent) => void;
  onDrop: (event: DragEvent) => void;
  onDragEnd: () => void;
};

// A saved photo or video, with the controls to move or remove it, or to
// make it the cover. "Earlier" moves it towards the cover. The arrows follow
// the reading direction; dragging does the same with the mouse
export default function MediaTile({
  media,
  isCover,
  isFirst,
  isLast,
  busy,
  drag,
  dragState,
  onMove,
  onMakeCover,
  onRemove,
}: {
  media: ListingMedia;
  isCover: boolean;
  isFirst: boolean;
  isLast: boolean;
  busy: boolean;
  // Left out while busy
  drag?: DragProps;
  dragState: "dragged" | "over" | null;
  onMove: (by: -1 | 1) => void;
  // Photos that aren't the cover
  onMakeCover?: () => void;
  onRemove: () => void;
}) {
  const t = useTranslations("ListingForm.photos");
  const src = mediaUrl(media.thumb_url ?? media.url);

  return (
    <li
      {...drag}
      title={drag ? t("drag") : undefined}
      className={cn(
        "group relative aspect-square overflow-hidden rounded-xl border bg-[#faf7ef] transition",
        drag && "cursor-grab active:cursor-grabbing",
        dragState === "dragged" && "opacity-40",
        dragState === "over" ? "border-[#1B6B4A] ring-2 ring-[#1B6B4A]/30" : "border-[#e8e2d6]",
      )}
    >
      {media.kind === "video" ? (
        <span className="flex size-full items-center justify-center text-[#8a6d1f]">
          <Play className="size-8" aria-hidden />
          <span className="sr-only">{t("video")}</span>
        </span>
      ) : (
        src && (
          // Served by the API host; next/image isn't configured for it
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" draggable={false} className="size-full object-cover" />
        )
      )}

      {isCover && (
        <span className="absolute start-2 top-2 rounded-full bg-[#0F4A31] px-2 py-0.5 text-[11px] font-bold text-white">
          {t("cover")}
        </span>
      )}
      {onMakeCover && (
        <button
          type="button"
          className={cn(iconButton, "absolute end-2 top-2")}
          disabled={busy}
          onClick={onMakeCover}
          aria-label={t("makeCover")}
          title={t("makeCover")}
        >
          <Star className="size-4" aria-hidden />
        </button>
      )}

      <div className={cn("absolute inset-x-2 bottom-2 flex justify-between gap-1")}>
        <div className="flex gap-1">
          <button
            type="button"
            className={iconButton}
            disabled={busy || isFirst}
            onClick={() => onMove(-1)}
            aria-label={t("earlier")}
          >
            <ArrowRight className="size-4 ltr:rotate-180" aria-hidden />
          </button>
          <button
            type="button"
            className={iconButton}
            disabled={busy || isLast}
            onClick={() => onMove(1)}
            aria-label={t("later")}
          >
            <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden />
          </button>
        </div>
        <button
          type="button"
          className={cn(iconButton, "text-[#B3261E]")}
          disabled={busy}
          onClick={onRemove}
          aria-label={t("remove")}
        >
          <Trash2 className="size-4" aria-hidden />
        </button>
      </div>
    </li>
  );
}
