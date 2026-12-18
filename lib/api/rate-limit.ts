import "server-only";

import { headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import type { Locale } from "next-intl";

import { redirect } from "@/i18n/server-navigation";
import {
  CALLBACK_URL_PARAM,
  PATHNAME_HEADER,
  RATE_LIMITED_PATH,
  safeCallbackUrl,
  splitPath,
} from "@/lib/auth-routes";
import { clientIpFrom } from "@/lib/client-ip";

// What the API client needs from the incoming request. Empty where there's
// no request (build, "use cache")
type RequestContext = {
  // The visitor's IP, passed on as X-Forwarded-For: the API limits per IP,
  // and every request would otherwise come from this server's
  clientIp: string | null;
  // Current page (path + search), only set on page renders: the proxy
  // doesn't set it for Route Handlers
  pathname: string | null;
  // A Server Action: it shows its own error instead of navigating away
  isAction: boolean;
};

export async function requestContext(): Promise<RequestContext> {
  try {
    const h = await headers();
    return {
      clientIp: clientIpFrom(h),
      pathname: h.get(PATHNAME_HEADER),
      isAction: h.has("next-action"),
    };
  } catch (error) {
    unstable_rethrow(error);
    return { clientIp: null, pathname: null, isAction: false };
  }
}

function isRateLimitedPage(pathname: string): boolean {
  return splitPath(pathname.split("?")[0]).pathname === RATE_LIMITED_PATH;
}

// A page read that got 429 goes to the countdown page, so the visitor keeps
// their session instead of seeing a signed-out header or an error page.
// Actions and Route Handlers keep the thrown error, and the countdown page
// itself never redirects (its layouts call the API too)
export function shouldRedirectOnRateLimit(
  method: string,
  context: RequestContext,
): context is RequestContext & { pathname: string } {
  return (
    method === "GET" &&
    !context.isAction &&
    context.pathname !== null &&
    !isRateLimitedPage(context.pathname)
  );
}

// Never returns
export async function redirectToRateLimited(
  locale: Locale,
  retryAfter: number,
  pathname: string,
): Promise<never> {
  const callbackUrl = safeCallbackUrl(pathname, null);
  return redirect({
    href: {
      pathname: RATE_LIMITED_PATH,
      query: {
        retry: String(retryAfter),
        ...(callbackUrl ? { [CALLBACK_URL_PARAM]: callbackUrl } : {}),
      },
    },
    locale,
  });
}
