"use client";

import { AnimatePresence, motion } from "motion/react";
import { EASE } from "./reveal";

// Cross-fades when `id` changes (a form giving way to what it sent, a view
// to its edit form), so the switch doesn't jump. The first render shows as is
export default function Swap({
  id,
  children,
  className,
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.25, ease: EASE }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
