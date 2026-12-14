import Image from "next/image";
import { ImageOff } from "lucide-react";

import { cn } from "@/lib/utils";

// A request's private photo. The link is signed and expires, so it's loaded
// as-is rather than through the image optimizer
export default function RequestPhoto({ src, alt, className }: { src?: string; alt: string; className?: string }) {
  return (
    <span className={cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f5f0e8]", className)}>
      {src ? (
        // Zooms a little when a parent `group` is hovered
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          sizes="112px"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      ) : (
        <ImageOff className="size-5 text-[#a9a99f]" aria-hidden />
      )}
    </span>
  );
}
