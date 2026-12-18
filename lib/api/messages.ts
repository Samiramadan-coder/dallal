import "server-only";

import type { Locale, Messages } from "next-intl";

import ar from "@/messages/ar.json";
import en from "@/messages/en.json";

import { resolveLocale } from "./locale";

// Imported directly instead of via getTranslations(), because the request
// config throws in Route Handlers and Server Actions
const messages: Record<Locale, Messages> = { en, ar };

// The whole catalog, for Server Actions that return their own message
export async function getServerMessages(locale?: Locale): Promise<Messages> {
  return messages[locale ?? (await resolveLocale())];
}

// "Too many attempts. Try again in N seconds."
export async function getRateLimitMessage(seconds: number, locale?: Locale): Promise<string> {
  const template = messages[locale ?? (await resolveLocale())].Api.rateLimited;
  return template.replace("{seconds}", String(seconds));
}

export async function getGenericErrorMessage(locale?: Locale): Promise<string> {
  return messages[locale ?? (await resolveLocale())].Api.genericError;
}
