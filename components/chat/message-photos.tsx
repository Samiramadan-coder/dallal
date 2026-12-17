"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ImageOff } from "lucide-react";

import { cn } from "@/lib/utils";

// The links are signed and last an hour: a photo that stopped loading says so
// instead of leaving a hole
export default function MessagePhotos({ photos }: { photos: string[] }) {
  const t = useTranslations("Chat");
  const [broken, setBroken] = useState<ReadonlySet<string>>(new Set());

  return (
    <div className={cn("grid gap-1.5", photos.length > 1 && "grid-cols-2")}>
      {photos.map((src) =>
        broken.has(src) ? (
          <p key={src} className="flex items-center gap-2 rounded-lg bg-black/5 p-3 text-xs">
            <ImageOff className="size-4 shrink-0" aria-hidden />
            {t("photoExpired")}
          </p>
        ) : (
          <a key={src} href={src} target="_blank" rel="noopener noreferrer">
            {/* Signed, short-lived link: not for the image optimizer */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={t("photo")}
              loading="lazy"
              onError={() => setBroken((set) => new Set(set).add(src))}
              className="max-h-64 w-full rounded-lg object-cover"
            />
          </a>
        ),
      )}
    </div>
  );
}
