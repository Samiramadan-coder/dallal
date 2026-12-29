import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { countryTimeZone } from "@/constants/time-zones";
import { localeFromRequest } from "@/lib/api/locale";
import { getCountryCode } from "@/lib/api/selected-country";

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
    // Dates and times follow the URL country's clock, not the server's. The
    // client provider takes it from here, so both sides show the same
    timeZone: countryTimeZone(await getCountryCode()),
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
