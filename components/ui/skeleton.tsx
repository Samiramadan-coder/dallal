"use client"

import { motion } from "motion/react"
import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <motion.div
      data-slot="skeleton"
      animate={{ opacity: [1, 0.5, 1] }}
      transition={{ duration: 2, ease: "easeInOut", repeat: Infinity }}
      className={cn("rounded-md bg-muted", className)}
      {...(props as object)}
    />
  )
}

export { Skeleton }
