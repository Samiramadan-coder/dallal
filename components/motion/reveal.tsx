"use client";

import { motion } from "motion/react";

export const EASE = [0.22, 1, 0.36, 1] as const;

const hidden = { opacity: 0, y: 24 };
const shown = { opacity: 1, y: 0 };

// Fades its children up: on scroll into view, or right away with `onMount`
export default function Reveal({
  children,
  delay = 0,
  onMount = false,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  onMount?: boolean;
  className?: string;
}) {
  // Plays from the server HTML (see .reveal-on-mount), not after hydration
  if (onMount) {
    return (
      <div
        className={className ? `reveal-on-mount ${className}` : "reveal-on-mount"}
        style={delay ? { animationDelay: `${delay}s` } : undefined}
      >
        {children}
      </div>
    );
  }

  return (
    <motion.div
      data-reveal
      className={className}
      initial={hidden}
      whileInView={shown}
      // "some": a tall section on a phone never gets 20% on screen
      viewport={{ once: true, amount: "some", margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.5, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
