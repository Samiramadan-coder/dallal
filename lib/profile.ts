"use server";

import { refresh } from "next/cache";

import { api, toFormData } from "@/lib/api/client";
import { clearSession } from "@/lib/api/auth-token";
import { resolveLocale } from "@/lib/api/locale";
import { HOME_PATH } from "@/lib/auth-routes";
import { redirect } from "@/i18n/server-navigation";
import { runAction } from "@/lib/api/errors";
import type { ActionResult } from "@/lib/api/errors";
import type { Phone } from "@/types/global";

// Bodiless POSTs must still send `{}`: one without a Content-Length is
// downgraded to GET before it reaches the API, which answers 405
const EMPTY_BODY = {};

// Update Avatar
// Multipart upload, so it goes through POST (PHP doesn't parse multipart
// bodies on PUT/PATCH). refresh() re-renders the layout, which refetches
// /me and pushes the new avatar_url into UserProvider
export async function updateAvatar(
  formData: FormData,
): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    const avatar = formData.get("avatar");
    const res = await api.post<{ message?: string }>(
      "/v1/me",
      toFormData({ avatar }),
    );
    refresh();
    return { message: res?.message ?? null };
  });
}

// Update Personal Details (PUT /me takes any of name, email, city_id, locale)
export async function updatePersonalDetails(values: {
  name: string;
  city_id: number | null;
  locale: string;
}): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    const res = await api.put<{ message?: string }>("/v1/me", values);
    refresh();
    return { message: res?.message ?? null };
  });
}

// Preferred language (emails, notifications). PUT /me accepts it alone
export async function updateLocale(
  locale: "ar" | "en",
): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    const res = await api.put<{ message?: string }>("/v1/me", { locale });
    return { message: res?.message ?? null };
  });
}

// Download my data: the API emails a copy of the account's data (202).
// Asking again within a few minutes answers 429 with a "check your email"
// message
export async function requestDataExport(): Promise<
  ActionResult<{ message: string | null }>
> {
  return runAction(async () => {
    const res = await api.post<{ message?: string }>(
      "/v1/me/data-export",
      EMPTY_BODY,
    );
    return { message: res?.message ?? null };
  });
}

// Change Phone, step 1: claims the new number and sends it a code.
// `phone` is the number in international format ("+971559876543") for
// step 2, or null if the API didn't return it
export async function requestPhoneChange(values: {
  country_id: number;
  phone: string;
}): Promise<ActionResult<{ message: string | null; phone: string | null }>> {
  return runAction(async () => {
    const res = await api.post<{
      message?: string;
      // `data.phone` is the Phone resource ({ id, phone, ... }), though
      // accept a plain string too
      data?: { phone?: Phone | string } | null;
    }>("/v1/me/phone/change", values);

    const phone = res?.data?.phone;
    const international =
      typeof phone === "string" ? phone : (phone?.phone ?? null);

    return { message: res?.message ?? null, phone: international };
  });
}

// Change Phone, step 2: confirms the new number with the code. It becomes
// the primary number and the old one is removed
export async function confirmPhoneChange(values: {
  phone: string;
  code: string;
}): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    const res = await api.post<{ message?: string }>(
      "/v1/me/phone/confirm",
      values,
    );
    refresh();
    return { message: res?.message ?? null };
  });
}

// Change Password. Other devices stay signed in
export async function changePassword(values: {
  current_password: string;
  password: string;
  password_confirmation: string;
}): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    const res = await api.put<{ message?: string }>("/v1/me/password", values);
    return { message: res?.message ?? null };
  });
}

// Delete Account, step 1: sends a code to the primary number
export async function sendDeleteAccountCode(): Promise<
  ActionResult<{ message: string | null }>
> {
  return runAction(async () => {
    const res = await api.post<{ message?: string }>(
      "/v1/me/delete/code",
      EMPTY_BODY,
    );
    return { message: res?.message ?? null };
  });
}

// Delete Account, step 2. The API takes the password or the code. On
// success every session ends, so the cookies are cleared and the user is
// sent home (like signOut); this only returns on failure
export async function deleteAccount(values: {
  password: string;
  code: string;
}): Promise<ActionResult<{ message: string | null }>> {
  const result = await runAction(async () => {
    const res = await api.delete<{ message?: string }>("/v1/me", values);
    return { message: res?.message ?? null };
  });
  if (!result.ok) return result;

  await clearSession();
  return redirect({ href: HOME_PATH, locale: await resolveLocale() });
}
