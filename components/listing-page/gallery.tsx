"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff, Play } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { mediaUrl } from "@/lib/listing-media";
import type { ListingMedia } from "@/types/listing";

// The listing's photos and video: a large one and thumbnails to switch.
// The cover (first photo) is shown first and loaded with priority
export default function Gallery({ media, title }: { media: ListingMedia[]; title: string }) {
  const t = useTranslations("ListingPage.gallery");
  const [index, setIndex] = useState(0);
  const current = media[index];

  if (!current) {
    return (
      <div className="flex aspect-4/3 items-center justify-center rounded-2xl bg-[#F5F0E8] text-[#b5b0a2]">
        <ImageOff className="size-10" aria-hidden />
      </div>
    );
  }

  const url = mediaUrl(current.url) ?? "";

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-[#F5F0E8]">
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
          <Image
            key={current.id}
            src={url}
            alt={t("photo", { title, n: index + 1, total: media.length })}
            fill
            priority={index === 0}
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover"
          />
        )}
      </div>

      {media.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto pb-1" aria-label={t("label")}>
          {media.map((item, i) => {
            const thumb = mediaUrl(item.thumb_url ?? (item.kind === "photo" ? item.url : null));
            return (
              <li key={item.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-current={i === index}
                  aria-label={item.kind === "video" ? t("video") : t("photo", { title, n: i + 1, total: media.length })}
                  className={cn(
                    "relative flex size-16 cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 bg-[#F5F0E8] sm:size-20",
                    i === index ? "border-[#1B6B4A]" : "border-transparent opacity-80 hover:opacity-100",
                  )}
                >
                  {thumb && <Image src={thumb} alt="" fill sizes="80px" className="object-cover" />}
                  {item.kind === "video" && (
                    <Play className="relative size-6 text-white drop-shadow" aria-hidden />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
