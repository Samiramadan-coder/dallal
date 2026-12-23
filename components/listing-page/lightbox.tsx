"use client";

import { useState } from "react";
import Image from "@/components/reusable/app-image";
import { ChevronLeft, ChevronRight, Minus, Play, Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { mediaUrl } from "@/lib/listing-media";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { ListingMedia } from "@/types/listing";

import { useSwipe } from "./use-swipe";

const MAX_ZOOM = 3;
const tool =
  "flex size-9 cursor-pointer items-center justify-center rounded-full hover:bg-white/10 disabled:cursor-default disabled:opacity-40";
const arrow =
  "absolute top-1/2 z-10 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/10 hover:bg-white/20";

// The photos full screen, with zoom. Arrow keys and swipes move between them
export default function Lightbox({
  media,
  title,
  open,
  index,
  onIndex,
  onClose,
}: {
  media: ListingMedia[];
  title: string;
  open: boolean;
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
}) {
  const t = useTranslations("ListingPage.gallery");
  const [zoom, setZoom] = useState(1);
  const current = media[index];

  function step(by: number) {
    setZoom(1);
    onIndex((index + by + media.length) % media.length);
  }
  const swipe = useSwipe(step);

  function onKeyDown(event: React.KeyboardEvent) {
    const rtl = document.documentElement.dir === "rtl";
    if (event.key === "ArrowRight") step(rtl ? -1 : 1);
    if (event.key === "ArrowLeft") step(rtl ? 1 : -1);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) return;
        setZoom(1);
        onClose();
      }}
    >
      <DialogContent
        aria-describedby={undefined}
        showCloseButton={false}
        onKeyDown={onKeyDown}
        className="top-0 inset-s-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-[#050D09] p-0 text-white ring-0 sm:max-w-none rtl:translate-x-0"
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <div className="flex items-center justify-between px-4 py-3 text-sm font-semibold">
          <span dir="ltr">
            {index + 1} / {media.length}
          </span>
          <div className="flex items-center gap-1" dir="ltr">
            <button type="button" aria-label={t("zoomOut")} disabled={zoom <= 1} onClick={() => setZoom(zoom - 0.5)} className={tool}>
              <Minus className="size-4" aria-hidden />
            </button>
            <span className="w-12 text-center">{zoom * 100}%</span>
            <button type="button" aria-label={t("zoomIn")} disabled={zoom >= MAX_ZOOM} onClick={() => setZoom(zoom + 0.5)} className={tool}>
              <Plus className="size-4" aria-hidden />
            </button>
            <DialogClose aria-label={t("close")} className={cn(tool, "ms-2")}>
              <X className="size-5" aria-hidden />
            </DialogClose>
          </div>
        </div>

        <div className="relative min-h-0 flex-1" {...(zoom === 1 ? swipe : {})}>
          <div className="size-full overflow-auto">
            {current?.kind === "video" ? (
              <video key={current.id} src={mediaUrl(current.url) ?? ""} controls playsInline className="size-full object-contain" />
            ) : (
              current && (
                <div className="relative mx-auto" style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }}>
                  <Image
                    key={current.id}
                    src={mediaUrl(current.url) ?? ""}
                    alt={t("photo", { title, n: index + 1, total: media.length })}
                    fill
                    sizes="100vw"
                    className="object-contain"
                  />
                </div>
              )
            )}
          </div>
          {media.length > 1 && (
            <>
              <button type="button" aria-label={t("previous")} onClick={() => step(-1)} className={cn(arrow, "inset-s-3")}>
                <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden />
              </button>
              <button type="button" aria-label={t("next")} onClick={() => step(1)} className={cn(arrow, "inset-e-3")}>
                <ChevronRight className="size-5 rtl:rotate-180" aria-hidden />
              </button>
            </>
          )}
        </div>

        {media.length > 1 && (
          <ul className="flex justify-center-safe gap-2 overflow-x-auto p-3">
            {media.map((item, i) => {
              const thumb = mediaUrl(item.thumb_url ?? (item.kind === "photo" ? item.url : null));
              return (
                <li key={item.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => step(i - index)}
                    aria-current={i === index}
                    aria-label={item.kind === "video" ? t("video") : t("photo", { title, n: i + 1, total: media.length })}
                    className={cn(
                      "relative flex size-12 cursor-pointer items-center justify-center overflow-hidden rounded-md border-2 bg-white/10",
                      i === index ? "border-[#C9A445]" : "border-transparent opacity-60 hover:opacity-100",
                    )}
                  >
                    {thumb && <Image src={thumb} alt="" fill sizes="48px" className="object-cover" />}
                    {item.kind === "video" && <Play className="relative size-4" aria-hidden />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
