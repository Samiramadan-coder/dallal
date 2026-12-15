import { animate } from "motion";

const options = { duration: 0.5, ease: [0.22, 1, 0.36, 1] } as const;

// Smooth scrolling driven by Motion instead of the browser's CSS behaviour.
// Reduced-motion visitors jump straight there
const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Scrolls an overflow-x container by `by` pixels. Snap points are switched off
// while it moves, or they would fight every frame
export function scrollElementBy(el: HTMLElement, by: number) {
  if (reduced()) {
    el.scrollLeft += by;
    return;
  }
  const from = el.scrollLeft;
  const snap = el.style.scrollSnapType;
  el.style.scrollSnapType = "none";
  animate(from, from + by, {
    ...options,
    onUpdate: (value) => {
      el.scrollLeft = value;
    },
    onComplete: () => {
      el.style.scrollSnapType = snap;
    },
  });
}

// Scrolls the page so `el` (or the very top) is at the top of the viewport
export function scrollPageTo(el?: HTMLElement | null) {
  // Honour scroll-mt-* (room for the sticky header), as scrollIntoView did
  const margin = el ? parseFloat(getComputedStyle(el).scrollMarginTop) || 0 : 0;
  const to = el ? el.getBoundingClientRect().top + window.scrollY - margin : 0;
  if (reduced()) {
    window.scrollTo(0, to);
    return;
  }
  animate(window.scrollY, to, {
    ...options,
    onUpdate: (value) => window.scrollTo(0, value),
  });
}
