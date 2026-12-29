"use client";

import { useEffect } from "react";

import { SESSION_EXPIRED, SESSION_PARAM } from "@/lib/api/auth-cookie";
import {
  CALLBACK_URL_PARAM,
  SIGN_IN_PATH,
  localizePath,
  safeCallbackUrl,
  splitPath,
} from "@/lib/auth-routes";
import { DEFAULT_COUNTRY } from "@/lib/country";

// The API refused the session: load the sign-in page, where the proxy deletes
// the cookies. A full load on purpose: a redirect() from the root layout,
// which every page shares, is repeated by the router without end when an
// open page refreshes
export default function SessionEnded() {
  useEffect(() => {
    const { pathname, search } = window.location;
    const { locale, country } = splitPath(pathname);
    const params = new URLSearchParams({ [SESSION_PARAM]: SESSION_EXPIRED });
    const callbackUrl = safeCallbackUrl(`${pathname}${search}`, null);
    if (callbackUrl) params.set(CALLBACK_URL_PARAM, callbackUrl);
    window.location.replace(
      `${localizePath(SIGN_IN_PATH, locale, country ?? DEFAULT_COUNTRY)}?${params}`,
    );
  }, []);

  return null;
}
