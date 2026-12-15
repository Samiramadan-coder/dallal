"use client";

import { Loader2 } from "lucide-react";
import { motion } from "motion/react";

const MotionLoader = motion.create(Loader2);

// A rotating loader icon
export default function Spin({ className }: { className?: string }) {
  return (
    <MotionLoader
      aria-hidden
      animate={{ rotate: 360 }}
      transition={{ duration: 1, ease: "linear", repeat: Infinity }}
      className={className}
    />
  );
}
