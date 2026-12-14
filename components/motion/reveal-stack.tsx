"use client";

import { Children, isValidElement } from "react";
import Reveal from "./reveal";

// A column whose blocks fade up one after another when the page opens.
// Left-out (false/null) children take no turn
export default function RevealStack({
  children,
  className,
  start = 0.08,
  step = 0.07,
}: {
  children: React.ReactNode;
  className?: string;
  // Seconds before the first block, and between blocks
  start?: number;
  step?: number;
}) {
  return (
    <div className={className}>
      {Children.toArray(children).map((child, index) => (
        // toArray's keys follow the original slots, so a block that shows up
        // after a refresh doesn't replay the others
        <Reveal key={isValidElement(child) ? child.key : index} onMount delay={start + index * step}>
          {child}
        </Reveal>
      ))}
    </div>
  );
}
