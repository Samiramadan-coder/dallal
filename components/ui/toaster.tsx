"use client";

import { useEffect, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CircleCheckIcon, InfoIcon, OctagonXIcon, TriangleAlertIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  dismiss,
  getServerToasts,
  getToasts,
  subscribe,
  type ToastItem,
  type ToastKind,
} from "@/lib/toast";

const ICONS: Record<ToastKind, React.ReactNode> = {
  default: null,
  success: <CircleCheckIcon className="size-4" />,
  info: <InfoIcon className="size-4" />,
  warning: <TriangleAlertIcon className="size-4" />,
  error: <OctagonXIcon className="size-4" />,
};

const TONES: Record<ToastKind, string> = {
  default: "",
  success: "text-[#3DAF77]",
  info: "text-sky-400",
  warning: "text-amber-400",
  error: "text-destructive",
};

function Toast({ item }: { item: ToastItem }) {
  useEffect(() => {
    const timer = setTimeout(() => dismiss(item.id), item.duration ?? 4000);
    return () => clearTimeout(timer);
  }, [item.id, item.duration]);

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: -16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.96 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-auto flex w-[min(24rem,calc(100vw-2rem))] items-start gap-3 rounded-lg border bg-popover p-3 text-sm text-popover-foreground shadow-lg"
    >
      {ICONS[item.kind] && (
        <span className={cn("mt-0.5 shrink-0", TONES[item.kind])}>{ICONS[item.kind]}</span>
      )}
      <div className="min-w-0 flex-1">
        <p className="font-medium">{item.message}</p>
        {item.description && (
          <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
        )}
      </div>
      {item.action && (
        <button
          type="button"
          onClick={() => {
            item.action?.onClick();
            dismiss(item.id);
          }}
          className="shrink-0 cursor-pointer text-xs font-semibold text-primary"
        >
          {item.action.label}
        </button>
      )}
    </motion.li>
  );
}

export function Toaster() {
  const items = useSyncExternalStore(subscribe, getToasts, getServerToasts);

  return (
    // Always mounted, so screen readers announce what is added to it
    <ul
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-4 z-100 m-0 flex list-none flex-col items-center gap-2 p-0">
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <Toast key={item.id} item={item} />
        ))}
      </AnimatePresence>
    </ul>
  );
}
