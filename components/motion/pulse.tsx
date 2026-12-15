"use client";

import { motion } from "motion/react";

// A block that breathes while something loads (or to mark a live state)
export default function Pulse({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <motion.div
      animate={{ opacity: [1, 0.5, 1] }}
      transition={{ duration: 2, ease: "easeInOut", repeat: Infinity }}
      className={className}
      {...(props as object)}
    >
      {children}
    </motion.div>
  );
}
