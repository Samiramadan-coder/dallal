import "server-only";

import { cookies, headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import type { Locale } from "next-intl";
import { hasLocale } from "next-intl";
import { getLocale } from "next-intl/server";

import { routing } from "@/i18n/routing";

// Set by the next-intl middleware on every request it handles
const INTL_LOCALE_HEADER = "x-next-intl-locale";

const localeCookieName =
  typeof routing.localeCookie === "object" && routing.localeCookie.name
    ? routing.localeCookie.name
    : "NEXT_LOCALE";

// "ar-AE,ar;q=0.9,en;q=0.8" → best supported locale, matching the
// base language too ("ar-AE" → "ar")
function matchAcceptLanguage(value: string | null): Locale | undefined {
  if (!value) return undefined;

  const ranked = value
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((param) => param.trim().startsWith("q="));
      return { tag: tag.toLowerCase(), q: q ? Number(q.trim().slice(2)) : 1 };
    })
    .filter(({ tag, q }) => tag && tag !== "*" && q > 0)
    .sort((a, b) => b.q - a.q);

  for (const { tag } of ranked) {
    const match =
      routing.locales.find((locale) => locale.toLowerCase() === tag) ??
      routing.locales.find(
        (locale) => locale.toLowerCase() === tag.split("-")[0],
      );
    if (match) return match;
  }

  return undefined;
}

// What the request itself says: the middleware's header, the locale
// cookie, then Accept-Language. undefined outside a request scope
export async function localeFromRequest(): Promise<Locale | undefined> {
  try {
    const requestHeaders = await headers();

    const fromMiddleware = requestHeaders.get(INTL_LOCALE_HEADER);
    if (hasLocale(routing.locales, fromMiddleware)) return fromMiddleware;

    const fromCookie = (await cookies()).get(localeCookieName)?.value;
    if (hasLocale(routing.locales, fromCookie)) return fromCookie;

    return matchAcceptLanguage(requestHeaders.get("accept-language"));
  } catch (error) {
    // No request scope (e.g. inside "use cache")
    unstable_rethrow(error);
    return undefined;
  }
}

// The page's locale. In Route Handlers there is no [locale] segment, so the
// request config falls back to localeFromRequest() (i18n/request.ts)
export async function resolveLocale(): Promise<Locale> {
  try {
    return await getLocale();
  } catch (error) {
    unstable_rethrow(error);
  }
  return (await localeFromRequest()) ?? routing.defaultLocale;
}
