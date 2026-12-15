import "server-only";

import { cookies } from "next/headers";

import { api } from "@/lib/api/client";

// "<user id>|<FCM token>": the token this browser last registered, and for
// whom. Sign-out unregisters it, and the browser registers again only when
// FCM hands it a new token or another account signs in
export const PUSH_TOKEN_COOKIE = "push_device";

export function pushDeviceKey(userId: number, token: string): string {
  return `${userId}|${token}`;
}

export type RegisteredPushDevice = { userId: number; token: string };

export async function getRegisteredPushDevice(): Promise<RegisteredPushDevice | null> {
  const value = (await cookies()).get(PUSH_TOKEN_COOKIE)?.value;
  if (!value) return null;
  const split = value.indexOf("|");
  const userId = Number(value.slice(0, split));
  const token = value.slice(split + 1);
  return split > 0 && Number.isInteger(userId) && token ? { userId, token } : null;
}

// On sign-out: this browser stops getting the account's push. Best effort,
// it must never keep the user signed in
export async function unregisterPushDevice(): Promise<void> {
  const device = await getRegisteredPushDevice();
  const jar = await cookies();
  if (!jar.has(PUSH_TOKEN_COOKIE)) return;

  try {
    if (device) {
      await api.delete("/v1/devices", { token: device.token }, { skipAuthRedirect: true });
    }
  } catch (error) {
    console.error("[push] removing the device failed", error);
  }
  jar.delete(PUSH_TOKEN_COOKIE);
}
