import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { localeFromRequest } from "@/lib/api/locale";

import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;

  // No [locale] segment (a Route Handler): use what the request says, so
  // /api/* answers in the language of the page that called it
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : ((await localeFromRequest()) ?? routing.defaultLocale);

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
