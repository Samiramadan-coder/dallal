"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { headingFont } from "@/constants/marketplace";
import { useLocale, useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";

// The section's heading and its sideways-scrolling list of store cards
export default function StoresCarousel({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = useLocale();
  const t = useTranslations("Home.verifiedStores");
  const listRef = useRef<HTMLUListElement>(null);
  const isRtl = locale === "ar";
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  // In RTL, scrollLeft goes from 0 to negative values, so use its magnitude.
  const updateEdges = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const offset = Math.abs(el.scrollLeft);
    setAtStart(offset <= 1);
    setAtEnd(offset + el.clientWidth >= el.scrollWidth - 1);
  }, []);

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, [updateEdges]);

  // dir: 1 = forward (next), -1 = backward (previous), in reading direction.
  const scroll = (dir: 1 | -1) => {
    const el = listRef.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    const step = card.getBoundingClientRect().width + 16; // card + gap-4
    el.scrollBy({ left: dir * (isRtl ? -step : step), behavior: "smooth" });
  };

  const navBtn =
    "flex size-10 items-center justify-center rounded-full border border-primary/30 text-card-foreground transition-colors hover:bg-primary/12 disabled:pointer-events-none disabled:opacity-35";

  return (
    <section
      aria-labelledby="verified-stores-title"
      className="bg-[#0A2A1C] py-16 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2
              id="verified-stores-title"
              className={`${headingFont(locale)} text-3xl font-bold text-card-foreground md:text-4xl`}
            >
              {t("title")}
            </h2>
            <p className="mt-2 text-[#B9B5A6]">{t("description")}</p>
          </div>
          <div className="hidden gap-2 md:flex">
            <button
              type="button"
              aria-label={t("previous")}
              onClick={() => scroll(-1)}
              disabled={atStart}
              className={navBtn}
            >
              <ChevronLeft className="size-4 rtl:rotate-180" />
            </button>
            <button
              type="button"
              aria-label={t("next")}
              onClick={() => scroll(1)}
              disabled={atEnd}
              className={navBtn}
            >
              <ChevronRight className="size-4 rtl:rotate-180" />
            </button>
          </div>
        </div>

        <ul
          ref={listRef}
          onScroll={updateEdges}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          {children}
        </ul>

        <Link
          href="/packages"
          className="mt-6 inline-block text-sm font-semibold text-primary hover:underline"
        >
          {t("plans")}
        </Link>
      </div>
    </section>
  );
}
