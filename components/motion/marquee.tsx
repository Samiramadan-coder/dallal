"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type AnimationPlaybackControls,
} from "motion/react";

const COPIES = 6;

// A strip that scrolls its content in a loop and pauses on hover. The content
// is repeated so the strip never shows a gap, however wide the screen
export default function Marquee({
  children,
  speed = 40,
  direction = "left",
  className,
}: {
  children: React.ReactNode;
  // Pixels per second
  speed?: number;
  direction?: "left" | "right";
  className?: string;
}) {
  const x = useMotionValue(0);
  const first = useRef<HTMLDivElement>(null);
  const playback = useRef<AnimationPlaybackControls | null>(null);
  const [width, setWidth] = useState(0);
  // animate() runs outside MotionConfig, so check the setting here
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = first.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setWidth(el.offsetWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!width || reduced) return;
    const from = direction === "left" ? 0 : -width;
    const to = direction === "left" ? -width : 0;
    playback.current = animate(x, [from, to], {
      duration: width / speed,
      ease: "linear",
      repeat: Infinity,
    });
    return () => playback.current?.stop();
  }, [width, speed, direction, x, reduced]);

  return (
    <div
      className={className}
      style={{ overflow: "hidden" }}
      onMouseEnter={() => playback.current?.pause()}
      onMouseLeave={() => playback.current?.play()}
    >
      <motion.div style={{ x }} className="flex w-max">
        {Array.from({ length: COPIES }, (_, i) => (
          <div
            key={i}
            ref={i === 0 ? first : undefined}
            aria-hidden={i > 0 || undefined}
            className="shrink-0"
          >
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
