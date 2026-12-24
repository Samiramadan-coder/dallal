"use client";

import { useTransition } from "react";
import { signOut } from "@/lib/auth";

// Signs out, then loads home as a full page: every client state of the
// session (the user, pollers, saved listings) starts over without it
// everywhere: every device of the account, not only this one
export function useSignOut(everywhere = false): [pending: boolean, run: () => void] {
  const [pending, startTransition] = useTransition();

  function run() {
    startTransition(async () => {
      const home = await signOut(everywhere);
      window.location.replace(home);
      // Stay pending until the page goes away
      await new Promise(() => {});
    });
  }

  return [pending, run];
}
