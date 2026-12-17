"use client";

import { useCallback, useEffect, useState } from "react";

import { getPushToken, pushSupported } from "@/lib/firebase";
import { registerPushDevice } from "@/lib/notification-actions";

export type PushState = "loading" | "unsupported" | "default" | "granted" | "denied";

// When this browser last registered its token. The backend can drop a
// device (stale-token cleanup, an FCM error) without the site knowing, so
// the cookie's "already registered" is trusted for a day at most
const SYNCED_AT_KEY = "push_synced_at";
const RESYNC_MS = 24 * 60 * 60 * 1000;

function recentlySynced(): boolean {
  try {
    const at = Number(localStorage.getItem(SYNCED_AT_KEY));
    return at > 0 && Date.now() - at < RESYNC_MS;
  } catch {
    return false;
  }
}

// Gets this browser's FCM token and registers it, unless the account got
// that very token within the last day. true = push is on
export async function syncPushToken(registeredToken?: string | null): Promise<boolean> {
  const token = await getPushToken();
  if (!token) return false;
  if (token === registeredToken && recentlySynced()) return true;
  const result = await registerPushDevice(token);
  if (result.ok) {
    try {
      localStorage.setItem(SYNCED_AT_KEY, String(Date.now()));
    } catch {}
  }
  return result.ok;
}

// Whether this browser can get push, and a way to ask for it (call
// enable() from a click: browsers hide prompts that come on their own)
export function usePush() {
  const [state, setState] = useState<PushState>("loading");

  useEffect(() => {
    let active = true;
    pushSupported().then((supported) => {
      if (active) setState(supported ? (Notification.permission as PushState) : "unsupported");
    });
    return () => {
      active = false;
    };
  }, []);

  const enable = useCallback(async (): Promise<boolean> => {
    const permission = await Notification.requestPermission();
    setState(permission as PushState);
    if (permission !== "granted") return false;
    return syncPushToken().catch((error) => {
      console.error("[push] registering failed", error);
      return false;
    });
  }, []);

  return { state, enable };
}
