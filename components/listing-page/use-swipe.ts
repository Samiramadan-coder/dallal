"use client";

import { useRef } from "react";
import { useLocale } from "next-intl";

const DISTANCE = 40;

// A sideways swipe moves one step: forwards towards the start of the line
// (left in English, right in Arabic)
export function useSwipe(step: (by: number) => void) {
  const rtl = useLocale() === "ar";
  const start = useRef<number | null>(null);

  return {
    onTouchStart: (e: React.TouchEvent) => {
      start.current = e.touches[0].clientX;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (start.current === null) return;
      const moved = e.changedTouches[0].clientX - start.current;
      start.current = null;
      if (Math.abs(moved) >= DISTANCE) step((moved < 0) === !rtl ? 1 : -1);
    },
  };
}
