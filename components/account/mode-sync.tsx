"use client";

import { useEffect } from "react";
import { writeAccountMode, type AccountMode } from "@/hooks/use-account-mode";

// Remembers the area the user is in (/account or /dashboard), so the header
// keeps that mode on the rest of the site (home, browse...)
export default function AccountModeSync({ mode }: { mode: AccountMode }) {
  useEffect(() => {
    writeAccountMode(mode);
  }, [mode]);

  return null;
}
