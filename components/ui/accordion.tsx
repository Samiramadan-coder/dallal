"use client";

import * as React from "react";
import { Accordion as AccordionPrimitive } from "radix-ui";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";

// Which items are open, and which item we are inside, so the content can
// animate its height with Motion
const OpenValues = React.createContext<string[]>([]);
const ItemValue = React.createContext("");

const toList = (v: string | string[] | undefined) =>
  v === undefined ? [] : Array.isArray(v) ? v : v ? [v] : [];

function Accordion({
  className,
  value,
  defaultValue,
  onValueChange,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  const [inner, setInner] = React.useState<string | string[] | undefined>(
    defaultValue,
  );
  const current = value !== undefined ? value : inner;

  return (
    <OpenValues.Provider value={toList(current)}>
      <AccordionPrimitive.Root
        {...({
          ...props,
          "data-slot": "accordion",
          className: cn("flex w-full flex-col", className),
          value: current,
          onValueChange: (next: string | string[]) => {
            setInner(next);
            (onValueChange as ((v: string | string[]) => void) | undefined)?.(next);
          },
        } as unknown as React.ComponentProps<typeof AccordionPrimitive.Root>)}
      />
    </OpenValues.Provider>
  );
}

function AccordionItem({
  className,
  value,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <ItemValue.Provider value={value}>
      <AccordionPrimitive.Item
        data-slot="accordion-item"
        value={value}
        className={cn("not-last:border-b", className)}
        {...props}
      />
    </ItemValue.Provider>
  );
}

function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/accordion-trigger relative flex flex-1 items-start justify-between rounded-lg border border-transparent py-2.5 text-start text-sm font-medium outline-none hover:underline focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:after:border-ring disabled:pointer-events-none disabled:opacity-50 **:data-[slot=accordion-trigger-icon]:ms-auto **:data-[slot=accordion-trigger-icon]:size-4 **:data-[slot=accordion-trigger-icon]:text-muted-foreground",
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon
          data-slot="accordion-trigger-icon"
          className="pointer-events-none shrink-0 group-aria-expanded/accordion-trigger:hidden"
        />
        <ChevronUpIcon
          data-slot="accordion-trigger-icon"
          className="pointer-events-none hidden shrink-0 group-aria-expanded/accordion-trigger:inline"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  const open = React.useContext(OpenValues).includes(React.useContext(ItemValue));

  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      forceMount
      asChild
      {...props}
    >
      <motion.div
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        style={{ overflow: "hidden" }}
        // Collapsed but still mounted: keep its links out of the tab order
        inert={!open}
        className="text-sm"
      >
        <div
          className={cn(
            "pt-0 pb-2.5 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
            className,
          )}
        >
          {children}
        </div>
      </motion.div>
    </AccordionPrimitive.Content>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
