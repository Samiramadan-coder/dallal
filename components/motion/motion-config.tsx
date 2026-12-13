"use client";

import { MotionConfig } from "motion/react";

// Honours the OS "reduce motion" setting, and shows everything without JS
export default function MotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <noscript>
        <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      {children}
    </MotionConfig>
  );
}
