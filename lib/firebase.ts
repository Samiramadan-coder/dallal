"use client";

import type { FirebaseOptions } from "firebase/app";

// The web app of the Firebase project the backend sends push from. These
// values are public by design
const config: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
const VAPID_KEY = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;

// Our own worker shows the push and opens its page (no Firebase code in it)
const WORKER_URL = "/firebase-messaging-sw.js";

// The Firebase SDK is imported on use, so it stays out of the page bundle

// Configured, and the browser can do web push (not iOS Safari outside a
// home-screen app, nor private windows in some browsers)
export async function pushSupported(): Promise<boolean> {
  if (!config.apiKey || !config.projectId || !config.messagingSenderId || !config.appId || !VAPID_KEY) {
    return false;
  }
  if (typeof window === "undefined" || !("Notification" in window) || !("serviceWorker" in navigator)) {
    return false;
  }
  const { isSupported } = await import("firebase/messaging");
  return isSupported().catch(() => false);
}

// This browser's FCM token. Only call it once permission is granted
export async function getPushToken(): Promise<string> {
  const [{ getApp, getApps, initializeApp }, { getMessaging, getToken }] =
    await Promise.all([import("firebase/app"), import("firebase/messaging")]);
  const app = getApps().length ? getApp() : initializeApp(config);
  const registration = await navigator.serviceWorker.register(WORKER_URL);
  return getToken(getMessaging(app), {
    vapidKey: VAPID_KEY,
    serviceWorkerRegistration: registration,
  });
}
