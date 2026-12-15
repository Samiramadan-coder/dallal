"use client";

import { createContext, useContext, useState } from "react";

// Radix only keeps a closed overlay mounted while a CSS animation runs. With
// Motion we hold the open state ourselves and let AnimatePresence play the exit
const OpenContext = createContext(false);

export const OpenProvider = OpenContext.Provider;
export const useIsOpen = () => useContext(OpenContext);

type RootProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

// Works controlled or not; hands back props for the Radix root
export function useOpenRoot({ open, defaultOpen, onOpenChange }: RootProps) {
  const [inner, setInner] = useState(defaultOpen ?? false);
  const controlled = open !== undefined;
  return {
    open: controlled ? open : inner,
    onOpenChange: (next: boolean) => {
      if (!controlled) setInner(next);
      onOpenChange?.(next);
    },
  };
}
