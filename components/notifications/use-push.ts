"use client";

import { useCallback, useEffect, useState } from "react";

import { getPushToken, pushSupported } from "@/lib/firebase";
import { registerPushDevice } from "@/lib/notification-actions";

export type PushState = "loading" | "unsupported" | "default" | "granted" | "denied";

// Gets this browser's FCM token and registers it, unless the account
// already has that very token. true = push is on
export async function syncPushToken(registeredToken?: string | null): Promise<boolean> {
  const token = await getPushToken();
  if (!token) return false;
  if (token === registeredToken) return true;
  const result = await registerPushDevice(token);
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
