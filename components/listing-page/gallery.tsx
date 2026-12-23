"use client";

import { useState } from "react";
import Image from "@/components/reusable/app-image";
import { ChevronLeft, ChevronRight, Expand, ImageOff, Play } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { mediaUrl } from "@/lib/listing-media";
import type { ListingMedia } from "@/types/listing";

import Swap from "@/components/motion/swap";
import Lightbox from "./lightbox";
import { useSwipe } from "./use-swipe";

const arrow =
  "absolute top-1/2 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#FDFBF6]/92 text-[#1A1A14] shadow-md hover:bg-[#FDFBF6] sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100";

// The listing's photos and video: a large one with arrows and a full-screen
// view, and thumbnails to switch. The cover (first photo) is shown first
export default function Gallery({ media, title }: { media: ListingMedia[]; title: string }) {
  const t = useTranslations("ListingPage.gallery");
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const step = (by: number) => setIndex((i) => (i + by + media.length) % media.length);
  const swipe = useSwipe(step);
  const current = media[index];

  if (!current) {
    return (
      <div className="flex aspect-4/3 md:max-lg:aspect-video items-center justify-center rounded-2xl border border-[#E8E1D0] bg-[#F0EADB] text-[#b5b0a2]">
        <ImageOff className="size-10" aria-hidden />
      </div>
    );
  }

  const url = mediaUrl(current.url) ?? "";
  const many = media.length > 1;
  const label = (i: number) =>
    media[i].kind === "video" ? t("video") : t("photo", { title, n: i + 1, total: media.length });

  return (
    <section aria-label={t("label")} className="flex flex-col gap-3">
      <div
        {...swipe}
        className="group relative aspect-4/3 md:max-lg:aspect-video touch-pan-y overflow-hidden rounded-2xl border border-[#E8E1D0] bg-[#F0EADB]"
      >
        <Swap id={String(current.id)} className="size-full">
        {current.kind === "video" ? (
          <video
            key={current.id}
            src={url}
            controls
            playsInline
            preload="metadata"
            poster={mediaUrl(current.thumb_url) ?? undefined}
            className="size-full bg-black object-contain"
          />
        ) : (
          <button type="button" onClick={() => setExpanded(true)} className="relative block size-full cursor-zoom-in">
            <Image
              key={current.id}
              src={url}
              alt={label(index)}
              fill
              priority={index === 0}
              sizes="(min-width: 1024px) 66vw, 100vw"
              className="object-cover"
            />
          </button>
        )}
        </Swap>

        {many && (
          <>
            <button type="button" aria-label={t("previous")} onClick={() => step(-1)} className={cn(arrow, "inset-s-3")}>
              <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden />
            </button>
            <button type="button" aria-label={t("next")} onClick={() => step(1)} className={cn(arrow, "inset-e-3")}>
              <ChevronRight className="size-5 rtl:rotate-180" aria-hidden />
            </button>
            {/* dir is on the inner span: on the positioned one it would flip `inset-s` */}
            <span className="pointer-events-none absolute bottom-3 inset-s-3 rounded-full bg-[#071E14]/72 px-3 py-1 text-xs font-semibold text-[#FDFBF6]">
              <span dir="ltr">
                {index + 1} / {media.length}
              </span>
            </span>
          </>
        )}
        <button
          type="button"
          aria-label={t("expand")}
          onClick={() => setExpanded(true)}
          className="absolute bottom-3 inset-e-3 flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#071E14]/72 text-[#FDFBF6] hover:bg-[#071E14]"
        >
          <Expand className="size-4" aria-hidden />
        </button>
      </div>

      {many && (
        <ul className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
          {media.map((item, i) => {
            const thumb = mediaUrl(item.thumb_url ?? (item.kind === "photo" ? item.url : null));
            return (
              <li key={item.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-current={i === index}
                  aria-label={label(i)}
                  className={cn(
                    "relative flex h-16 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 bg-[#F0EADB]",
                    i === index ? "border-[#1B6B4A]" : "border-transparent hover:border-[#C9A445]",
                  )}
                >
                  {thumb && <Image src={thumb} alt="" fill sizes="80px" className="object-cover" />}
                  {item.kind === "video" && <Play className="relative size-6 text-white drop-shadow" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <Lightbox
        media={media}
        title={title}
        open={expanded}
        index={index}
        onIndex={setIndex}
        onClose={() => setExpanded(false)}
      />
    </section>
  );
}
