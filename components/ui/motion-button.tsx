"use client";

import { motion } from "motion/react";

// The plain <button> path of Button, with a small press. Kept apart so
// button.tsx stays usable from server components (asChild, buttonVariants)
export default function MotionButton(props: React.ComponentProps<"button">) {
  return (
    <motion.button
      whileTap={props.disabled ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.12 }}
      {...(props as object)}
    />
  );
}
