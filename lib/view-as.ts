"use server";

import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";

import { redirect } from "@/i18n/server-navigation";
import { api } from "@/lib/api/client";
import { VIEW_AS_COOKIE_NAME, viewAsCookies } from "@/lib/api/auth-cookie";
import { clearSession } from "@/lib/api/auth-token";
import { ApiError, UnauthorizedError, runAction } from "@/lib/api/errors";
import type { ActionResult } from "@/lib/api/errors";
import { resolveLocale } from "@/lib/api/locale";
import { getCountryCode } from "@/lib/api/selected-country";
import { ACCOUNT_PATH, HOME_PATH, localizePath } from "@/lib/auth-routes";
import type { MeResponse } from "@/types/global";

// A token is a few hundred characters; anything far bigger isn't one
const TOKEN_MAX_LENGTH = 4096;

// Starts a read-only session as a user, from the token the admin dashboard
// got from POST /admin/users/{id}/view-as. Any session this browser had is
// replaced: an admin's own website session would otherwise be refreshed
// back over the user's. Returns where to go: the user's account page, in
// their country
export async function startViewAs(
  token: unknown,
): Promise<ActionResult<{ name: string; redirectTo: string }>> {
  return runAction(async () => {
    const invalid = async () =>
      new ApiError(400, (await getTranslations("ViewAs"))("invalid"));
    if (
      typeof token !== "string" ||
      !token.trim() ||
      token.length > TOKEN_MAX_LENGTH
    ) {
      throw await invalid();
    }

    // Checked before anything is stored. An expired or wrong token answers
    // 401 ("You are not signed in."): say the link is bad instead
    const { data } = await api
      .get<{ data: MeResponse }>("/v1/me", {
        auth: false,
        skipAuthRedirect: true,
        headers: { Authorization: `Bearer ${token}` },
      })
      .catch(async (error: unknown) => {
        throw error instanceof UnauthorizedError ? await invalid() : error;
      });

    // Worked out before anything is stored, so a failure leaves no session
    const redirectTo = localizePath(
      ACCOUNT_PATH,
      await resolveLocale(),
      countryCode(data.user.primary_country) ?? (await getCountryCode()),
    );
    const name = data.user.name || "—";

    await clearSession();
    const store = await cookies();
    for (const [cookie, value, options] of viewAsCookies(token, name)) {
      store.set(cookie, value, options);
    }

    return { name, redirectTo };
  });
}

// The user's country segment ("ae"). /v1/me sends a country object; a
// bare code ("AE") is accepted too
function countryCode(country: unknown): string | null {
  const code =
    typeof country === "string"
      ? country
      : (country as { code?: unknown } | null)?.code;
  return typeof code === "string" && code ? code.toLowerCase() : null;
}

// Ends the read-only session (the banner's "Exit") and goes home signed out.
// Nothing is sent to the API: the view-as token can't log out (a write)
// and expires on its own
export async function exitViewAs(): Promise<void> {
  const viewing = (await cookies()).get(VIEW_AS_COOKIE_NAME);
  if (viewing) await clearSession();
  await redirect({ href: HOME_PATH, locale: await resolveLocale() });
}
