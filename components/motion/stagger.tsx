"use client";

import { motion } from "motion/react";
import { EASE } from "./reveal";

const list = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.06 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};

type Props = { children: React.ReactNode; className?: string };

// A list whose items cascade in when it scrolls into view
export function Stagger({
  as = "ul",
  children,
  className,
}: Props & { as?: "ul" | "ol" }) {
  const List = as === "ol" ? motion.ol : motion.ul;
  return (
    <List
      className={className}
      variants={list}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: "some" }}
    >
      {children}
    </List>
  );
}

// `lift` raises the card a little on hover; `layout` slides it to its new
// place when the list is re-sorted
export function StaggerItem({
  lift = false,
  layout = false,
  children,
  className,
}: Props & { lift?: boolean; layout?: boolean }) {
  return (
    <motion.li
      data-reveal
      className={className}
      variants={item}
      layout={layout ? "position" : undefined}
      transition={layout ? { layout: { duration: 0.35, ease: EASE } } : undefined}
      whileHover={lift ? { y: -4 } : undefined}
    >
      {children}
    </motion.li>
  );
}
