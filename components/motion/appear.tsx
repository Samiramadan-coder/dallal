"use client";

import { AnimatePresence, motion } from "motion/react";
import { EASE } from "./reveal";

// A block that opens and closes in place (a hint, a note, an error) instead
// of pushing the page around. `className` goes on the inner box, so spacing
// there opens with it
export default function Appear({
  show,
  children,
  className,
}: {
  show: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          key="appear"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="overflow-hidden"
        >
          <div className={className}>{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
