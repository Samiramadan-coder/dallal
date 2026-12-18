"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";

import { useRouter } from "@/i18n/navigation";
import { pushSupported } from "@/lib/firebase";
import {
  CHAT_ARRIVED_EVENT,
  isChatPush,
  NOTIFICATIONS_ARRIVED_EVENT,
} from "@/lib/notification-link";

import { syncPushToken } from "./use-push";

type PushMessage = { type: "push"; title: string; body: string; url: string };

// For a signed-in user: keeps this browser's FCM token registered (only
// once they allowed notifications; asking is the Enable button's job), and
// shows a push that arrives while the site is in view
export default function PushListener({
  registeredToken,
}: {
  // The token the account already has from this browser, if any
  registeredToken: string | null;
}) {
  const t = useTranslations("Notifications");
  const router = useRouter();

  useEffect(() => {
    let active = true;
    pushSupported().then((supported) => {
      if (!active || !supported || Notification.permission !== "granted") return;
      syncPushToken(registeredToken).catch((error) =>
        console.error("[push] registering failed", error),
      );
    });
    return () => {
      active = false;
    };
  }, [registeredToken]);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    function onMessage(event: MessageEvent<PushMessage>) {
      if (event.data?.type !== "push") return;
      const { title, body, url } = event.data;
      toast(title || t("new"), {
        description: body,
        action: { label: t("open"), onClick: () => router.push(url) },
      });
      // The bell re-reads its own count, and the page's data refreshes
      window.dispatchEvent(new Event(NOTIFICATIONS_ARRIVED_EVENT));
      // An open thread shows the new message now, not at its next poll
      if (isChatPush(url)) window.dispatchEvent(new Event(CHAT_ARRIVED_EVENT));
      // Also re-reads /me, which carries the messages badge
      router.refresh();
    }

    navigator.serviceWorker.addEventListener("message", onMessage);
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [router, t]);

  return null;
}
