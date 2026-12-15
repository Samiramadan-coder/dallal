"use client";

import { motion } from "motion/react";

// A small live dot that breathes
export function PulseDot({ className }: { className?: string }) {
  return (
    <motion.span
      aria-hidden
      animate={{ opacity: [1, 0.4, 1] }}
      transition={{ duration: 2, ease: "easeInOut", repeat: Infinity }}
      className={className}
    />
  );
}

// A ring that swells and fades out behind a dot
export function PingDot({ className }: { className?: string }) {
  return (
    <motion.span
      aria-hidden
      animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
      transition={{ duration: 1.2, ease: "easeOut", repeat: Infinity }}
      className={className}
    />
  );
}
