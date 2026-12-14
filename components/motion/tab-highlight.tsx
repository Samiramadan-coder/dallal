"use client";

import { motion } from "motion/react";

import { cn } from "@/lib/utils";
import { EASE } from "./reveal";

// The filled background of the chosen tab or pill. Render it inside the
// chosen one only (its parent `relative`, its label above it): with the same
// `group` it slides from the last choice, even across a navigation
export default function TabHighlight({ group, className }: { group: string; className?: string }) {
  return (
    <motion.span
      layoutId={group}
      transition={{ duration: 0.3, ease: EASE }}
      className={cn("absolute inset-0 rounded-lg bg-[#0F4A31]", className)}
      aria-hidden
    />
  );
}
