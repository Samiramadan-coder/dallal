"use client"

import * as React from "react"
import { Dialog as DrawerPrimitive } from "radix-ui"
import { AnimatePresence, motion, useDragControls, type PanInfo } from "motion/react"

import { cn } from "@/lib/utils"
import { useOpenRoot, OpenProvider, useIsOpen } from "@/components/ui/open-state"
import { EASE } from "@/components/motion/reveal"

type Direction = "top" | "bottom" | "left" | "right"

const DrawerContext = React.createContext<{
  direction: Direction
  close: () => void
}>({ direction: "bottom", close: () => {} })

// A panel that slides in from an edge and can be dragged back out
function Drawer({
  direction = "bottom",
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Root> & { direction?: Direction }) {
  const root = useOpenRoot({ open, defaultOpen, onOpenChange })
  return (
    <DrawerContext.Provider
      value={{ direction, close: () => root.onOpenChange(false) }}
    >
      <OpenProvider value={root.open}>
        <DrawerPrimitive.Root data-slot="drawer" {...root} {...props} />
      </OpenProvider>
    </DrawerContext.Provider>
  )
}

function DrawerTrigger({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

function DrawerPortal({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />
}

function DrawerClose({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

function DrawerOverlay({ className }: { className?: string }) {
  return (
    <DrawerPrimitive.Overlay asChild forceMount>
      <motion.div
        data-slot="drawer-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className={cn(
          "fixed inset-0 z-50 bg-black/10 supports-backdrop-filter:backdrop-blur-xs",
          className
        )}
      />
    </DrawerPrimitive.Overlay>
  )
}

function DrawerHandle({
  controls,
  className,
}: {
  controls: ReturnType<typeof useDragControls>
  className?: string
}) {
  return (
    <div
      onPointerDown={(e) => controls.start(e)}
      className={cn("mx-auto flex w-full shrink-0 touch-none justify-center py-2", className)}
    >
      <span className="h-1 w-[100px] rounded-full bg-muted" />
    </div>
  )
}

const OFFSCREEN: Record<Direction, { x?: string; y?: string }> = {
  top: { y: "-100%" },
  bottom: { y: "100%" },
  left: { x: "-100%" },
  right: { x: "100%" },
}

// Dragging this far (px) or flicking this fast (px/s) toward the edge closes it
const CLOSE_DISTANCE = 80
const CLOSE_VELOCITY = 500

function DrawerContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content>) {
  const { direction, close } = React.useContext(DrawerContext)
  const open = useIsOpen()
  const controls = useDragControls()
  const vertical = direction === "top" || direction === "bottom"
  const sign = direction === "top" || direction === "left" ? -1 : 1

  function onDragEnd(_: PointerEvent, info: PanInfo) {
    const offset = (vertical ? info.offset.y : info.offset.x) * sign
    const velocity = (vertical ? info.velocity.y : info.velocity.x) * sign
    if (offset > CLOSE_DISTANCE || velocity > CLOSE_VELOCITY) close()
  }

  return (
    <DrawerPortal data-slot="drawer-portal" forceMount>
      <AnimatePresence>
        {open && <DrawerOverlay key="overlay" />}
        {open && (
          <DrawerPrimitive.Content key="content" asChild forceMount {...props}>
            <motion.div
              data-slot="drawer-content"
              data-vaul-drawer-direction={direction}
              initial={OFFSCREEN[direction]}
              animate={{ x: 0, y: 0 }}
              exit={OFFSCREEN[direction]}
              transition={{ duration: 0.3, ease: EASE }}
              drag={vertical ? "y" : "x"}
              // Only the handle starts a drag, so the content can still scroll
              dragListener={false}
              dragControls={controls}
              dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
              dragElastic={{
                top: direction === "top" ? 0.6 : 0,
                bottom: direction === "bottom" ? 0.6 : 0,
                left: direction === "left" ? 0.6 : 0,
                right: direction === "right" ? 0.6 : 0,
              }}
              onDragEnd={onDragEnd}
              className={cn(
                "group/drawer-content fixed z-50 flex h-auto flex-col bg-popover text-sm text-popover-foreground data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-[80vh] data-[vaul-drawer-direction=bottom]:rounded-t-xl data-[vaul-drawer-direction=bottom]:border-t data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:start-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=left]:rounded-e-xl data-[vaul-drawer-direction=left]:border-e data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:end-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:rounded-s-xl data-[vaul-drawer-direction=right]:border-s data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80vh] data-[vaul-drawer-direction=top]:rounded-b-xl data-[vaul-drawer-direction=top]:border-b data-[vaul-drawer-direction=left]:sm:max-w-sm data-[vaul-drawer-direction=right]:sm:max-w-sm",
                className
              )}
            >
              {direction === "bottom" && <DrawerHandle controls={controls} className="mt-4" />}
              {children}
              {direction === "top" && <DrawerHandle controls={controls} className="absolute inset-x-0 bottom-0 z-10" />}
            </motion.div>
          </DrawerPrimitive.Content>
        )}
      </AnimatePresence>
    </DrawerPortal>
  )
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex flex-col gap-0.5 p-4 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center group-data-[vaul-drawer-direction=top]/drawer-content:text-center md:gap-0.5 md:text-start",
        className
      )}
      {...props}
    />
  )
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function DrawerTitle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn(
        "text-base font-medium text-foreground",
        className
      )}
      {...props}
    />
  )
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
}
