"use client"

import { cn } from "@/lib/utils"
import { Loader2Icon } from "lucide-react"
import { motion } from "motion/react"

const MotionLoader = motion.create(Loader2Icon)

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <MotionLoader
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      animate={{ rotate: 360 }}
      transition={{ duration: 1, ease: "linear", repeat: Infinity }}
      className={cn("size-4", className)}
      {...(props as object)}
    />
  )
}

export { Spinner }
