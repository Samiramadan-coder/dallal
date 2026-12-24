"use client";

import { useTransition } from "react";
import { signOut } from "@/lib/auth";

// Signs out, then loads home as a full page: every client state of the
// session (the user, pollers, saved listings) starts over without it
export function useSignOut(): [pending: boolean, run: () => void] {
  const [pending, startTransition] = useTransition();

  function run() {
    startTransition(async () => {
      const home = await signOut();
      window.location.replace(home);
      // Stay pending until the page goes away
      await new Promise(() => {});
    });
  }

  return [pending, run];
}
