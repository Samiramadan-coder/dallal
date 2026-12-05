"use client";

import { useEffect, useRef } from "react";

import type { KycStatus } from "@/types/kyc";

// What tells one status apart from another
function fingerprint(status: KycStatus): string {
  return [
    status.level,
    status.status,
    status.reason,
    status.request?.type,
    status.verified_at,
    status.attempts_left,
  ].join("|");
}

// While `active`, polls /api/kyc/status every `interval` ms (only while the
// tab is visible, and right away when it comes back) and calls `onChange`
// once the answer differs from the first one: the user finished with the
// provider (here, in another tab or on their phone) or an admin decided
export function useKycStatusPolling(
  active: boolean,
  interval: number,
  onChange: (status: KycStatus) => void,
) {
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    if (!active) return;

    let baseline: string | null = null;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function poll() {
      if (stopped || document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/kyc/status", { cache: "no-store" });
        // Signed out (401) or the API is down: stop rather than hammer it
        if (!res.ok) {
          stopped = true;
          return;
        }
        const status = (await res.json()) as KycStatus;
        const current = fingerprint(status);
        if (baseline === null) baseline = current;
        else if (current !== baseline) {
          stopped = true;
          onChangeRef.current(status);
          return;
        }
      } catch {
        // Offline for a moment: try again next tick
      }
      if (!stopped) timer = setTimeout(poll, interval);
    }

    function onVisible() {
      if (document.visibilityState !== "visible" || stopped) return;
      clearTimeout(timer);
      poll();
    }

    poll();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [active, interval]);
}
