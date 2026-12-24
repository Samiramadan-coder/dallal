"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

import Image from "@/components/reusable/app-image";
import { Link } from "@/i18n/navigation";
import { mediaUrl } from "@/lib/listing-media";
import { cn } from "@/lib/utils";
import type { SiteBanner } from "@/types/site";

const AUTOPLAY_MS = 5000;

// One banner: our own path ("/market") through the localized Link, anything
// else (another host) in a new tab, or just the picture with no link
function Slide({ banner, label }: { banner: SiteBanner; label: string }) {
  const src = mediaUrl(banner.image_url);
  if (!src) return null;
  const picture = (
    <Image
      src={src}
      alt={label}
      fill
      sizes="(min-width: 1280px) 1216px, 100vw"
      className="object-cover"
    />
  );
  const link = banner.link?.trim();
  if (!link) return picture;
  return link.startsWith("/") && !link.startsWith("//") ? (
    <Link href={link} className="absolute inset-0">
      {picture}
    </Link>
  ) : (
    <a href={link} target="_blank" rel="noopener noreferrer" className="absolute inset-0">
      {picture}
    </a>
  );
}

// The admin's banners (GET /v1/site), in their order: a swipeable strip that
// moves on by itself every few seconds, paused on hover or focus and for
// visitors who ask for reduced motion
export default function HeroBanners({ banners }: { banners: SiteBanner[] }) {
  const t = useTranslations("Home.banners");
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = banners.length;

  // Scrolls by the slide's distance from the track's edge, which works the
  // same left-to-right and right-to-left
  const go = useCallback(
    (index: number) => {
      const el = track.current;
      const slide = el?.children[(index + count) % count] as HTMLElement | undefined;
      if (!el || !slide) return;
      const delta = slide.getBoundingClientRect().left - el.getBoundingClientRect().left;
      el.scrollBy({ left: delta, behavior: "smooth" });
    },
    [count],
  );

  // The slide nearest the track's edge is the active one
  function onScroll() {
    const el = track.current;
    if (!el) return;
    const edge = el.getBoundingClientRect().left;
    let nearest = 0;
    let best = Infinity;
    [...el.children].forEach((child, i) => {
      const d = Math.abs(child.getBoundingClientRect().left - edge);
      if (d < best) [best, nearest] = [d, i];
    });
    setActive(nearest);
  }

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => go(active + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [active, paused, count, go]);

  if (!count) return null;

  const arrow =
    "absolute top-1/2 z-10 hidden size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-background/70 text-card-foreground backdrop-blur hover:bg-background md:flex";

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("label")}
      className="relative mx-auto max-w-7xl px-6 pb-12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative">
        <div
          ref={track}
          onScroll={onScroll}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-2xl border border-primary/20 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {banners.map((banner, i) => (
            <div
              key={banner.id}
              role="group"
              aria-roledescription="slide"
              aria-label={t("slide", { n: i + 1, count })}
              className="relative aspect-2/1 w-full shrink-0 snap-start md:aspect-3/1"
            >
              <Slide banner={banner} label={t("slide", { n: i + 1, count })} />
            </div>
          ))}
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(active - 1)}
              aria-label={t("previous")}
              className={cn(arrow, "start-3")}
            >
              <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              aria-label={t("next")}
              className={cn(arrow, "end-3")}
            >
              <ChevronRight className="size-5 rtl:rotate-180" aria-hidden />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="mt-3 flex justify-center gap-2">
          {banners.map((banner, i) => (
            <button
              key={banner.id}
              type="button"
              onClick={() => go(i)}
              aria-label={t("goTo", { n: i + 1 })}
              aria-current={i === active}
              className={cn(
                "h-2 cursor-pointer rounded-full transition-all",
                i === active ? "w-6 bg-primary" : "w-2 bg-primary/30 hover:bg-primary/60",
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}
