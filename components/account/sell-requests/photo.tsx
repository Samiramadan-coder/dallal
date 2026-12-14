import Image from "next/image";
import { ImageOff } from "lucide-react";

import { cn } from "@/lib/utils";

// A request's private photo. The link is signed and expires, so it's loaded
// as-is rather than through the image optimizer
export default function RequestPhoto({ src, alt, className }: { src?: string; alt: string; className?: string }) {
  return (
    <span className={cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f5f0e8]", className)}>
      {src ? (
        <Image src={src} alt={alt} fill unoptimized sizes="96px" className="object-cover" />
      ) : (
        <ImageOff className="size-5 text-[#a9a99f]" aria-hidden />
      )}
    </span>
  );
}
