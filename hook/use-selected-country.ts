"use client";

import { useTransition } from "react";
import { Country } from "@/types/global";
import { resolveCountry } from "@/lib/country";
import { writeCountryCookie } from "@/lib/country-cookie";
import { useCountryParam, usePathname, useRouter } from "@/i18n/navigation";

// Country of the current URL. Selecting another one opens the same page
// in that country ("/sa/browse" → "/ae/browse")
export function useSelectedCountry(countries: Country[]) {
  const code = useCountryParam();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const isLive = (c: Country) => c.status === "live";
  // Live and coming-soon countries can be browsed (Apidog); a coming-soon
  // one shows its waitlist bar (ComingSoonView)
  const canBrowse = (c: Country) => isLive(c) || c.status === "coming_soon";
  const selected = resolveCountry(countries, code);

  const select = (country: Country) => {
    if (!canBrowse(country) || country.code.toLowerCase() === code) return;
    // An explicit choice is the new preference
    writeCountryCookie(country.code.toLowerCase());
    // Keep the current query string (filters, tabs…)
    const search = window.location.search;
    startTransition(() => {
      router.replace(`${pathname}${search}`, {
        country: country.code.toLowerCase(),
      });
    });
  };

  return { selected, select, isLive, canBrowse, pending };
}
