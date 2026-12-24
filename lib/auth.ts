"use server";

import { cookies } from "next/headers";
import { api } from "@/lib/api/client";
import { readSessionTokens } from "@/lib/api/auth-cookie";
import { clearSession, setSession } from "@/lib/api/auth-token";
import { ForbiddenError, runAction } from "@/lib/api/errors";
import type { ActionResult } from "@/lib/api/errors";
import { resolveLocale } from "@/lib/api/locale";
import {
  accountHoldFrom,
  clearAccountHold,
  setAccountHold,
} from "@/lib/api/account-hold";
import {
  ACCOUNT_HOLD_PATH,
  ACCOUNT_PATH,
  HOME_PATH,
  localizePath,
  safeCallbackUrl,
} from "@/lib/auth-routes";
import { getCountryCode, getSelectedCountry } from "@/lib/api/selected-country";
import { getCountries } from "@/lib/api/global";
import { COUNTRY_COOKIE } from "@/lib/country";
import { unregisterPushDevice } from "@/lib/push-device";
import type { ForgotPasswordFormData } from "@/types/forgot-password";
import { parseOTPChannel } from "@/types/otp-verify";
import type { OTPChannel, OTPVerifyFormData } from "@/types/otp-verify";
import type { ResetPasswordFormData } from "@/types/reset-password";
import type { SignInFormData } from "@/types/sign-in";
import type { SignUpFormData } from "@/types/sign-up";

type MessageResponse = { message: string };
// Endpoints that send an OTP also say which channel they used
type OTPSentResponse = {
  message: string;
  channel?: unknown;
  data?: { channel?: unknown };
};
type OTPSent = { message: string; channel?: OTPChannel };

function sentVia(res: OTPSentResponse): OTPChannel | undefined {
  return parseOTPChannel(res.data?.channel ?? res.channel);
}

// Login, Verify code, Refresh and social sign-in answer with an access
// token (60 min) and a refresh token (30 days) in `data` (DH-20)
type TokenResponse = { message: string; data?: unknown };

// Stores the session from a token response. A 2xx without a token is an
// API bug, shown as the generic error
async function startSession(res: TokenResponse): Promise<void> {
  const tokens = readSessionTokens(res.data);
  if (!tokens) throw new Error("The API answered without a token");
  await setSession(tokens);
  // A lifted suspension: the appeal's support token isn't needed anymore
  await clearAccountHold();
}

// A suspended or banned account (403 with data.status): keep the reason,
// end date and support-only token for the hold page, and go there
async function toAccountHold(
  error: unknown,
): Promise<{ status: "on-hold"; redirectTo: string } | undefined> {
  const hold = accountHoldFrom(error);
  if (!hold) return undefined;
  await setAccountHold(hold);
  return {
    status: "on-hold",
    redirectTo: localizePath(
      ACCOUNT_HOLD_PATH,
      await resolveLocale(),
      await getCountryCode(),
    ),
  };
}

// The account's primary number as the API stored it ("+971501112233")
function primaryPhone(user: unknown): string | undefined {
  const phones = (user as { phones?: unknown } | undefined)?.phones;
  if (!Array.isArray(phones)) return undefined;
  const primary =
    phones.find((p) => p?.is_primary) ?? (phones[0] as unknown);
  const phone = (primary as { phone?: unknown } | undefined)?.phone;
  return typeof phone === "string" && phone ? phone : undefined;
}

// Guest endpoints: no token is sent, and a 401 (e.g. wrong credentials)
// is shown as an error instead of redirecting to sign-in
const GUEST = { auth: false, skipAuthRedirect: true } as const;

// Where to go after signing in: the callbackUrl if it's safe, else
// `fallback`. Already localized, so navigate with next/navigation's router
async function afterSignInUrl(
  callbackUrl?: string | null,
  fallback: string = HOME_PATH,
): Promise<string> {
  return safeCallbackUrl(
    // Action arguments come from the client, so don't trust the type
    typeof callbackUrl === "string" ? callbackUrl : null,
    localizePath(fallback, await resolveLocale(), await getCountryCode()),
  );
}

type RegisterResponse = OTPSentResponse & { data?: { user?: unknown } };

// "0501112233" in the UAE → "+971501112233"
async function internationalPhone(
  phone: string,
  countryId: number,
): Promise<string> {
  const country = (await getCountries()).find((c) => c.id === countryId);
  const local = phone.replace(/\D/g, "").replace(/^0+/, "");
  return `${country?.dial_code ?? ""}${local}`;
}

// Live or coming-soon country of a phone ("+971501112233" → "ae"), longest dial code wins
async function phoneCountry(phone: string): Promise<string | null> {
  const full = "+" + String(phone).trim().replace(/^\+/, "");
  const match = (await getCountries())
    .filter(
      (c) =>
        (c.status === "live" || c.status === "coming_soon") &&
        c.dial_code &&
        full.startsWith(c.dial_code),
    )
    .sort((a, b) => b.dial_code.length - a.dial_code.length)[0];
  return match ? match.code.toLowerCase() : null;
}

// Sign Up. Returns the phone the OTP was sent to, for the verify page
export async function signUp(
  values: SignUpFormData,
): Promise<ActionResult<OTPSent & { phone: string }>> {
  return runAction(async () => {
    const countryId = Number(values.country_id);
    // email is optional: leave it out rather than send ""
    const { email, ...rest } = values;
    const res = await api.post<RegisterResponse>(
      "/v1/auth/register",
      { ...rest, ...(email && { email }), country_id: countryId },
      GUEST,
    );

    // Prefer the number as the API normalised it (data.user.phones)
    return {
      message: res.message,
      channel: sentVia(res),
      phone:
        primaryPhone(res.data?.user) ??
        (await internationalPhone(values.phone, countryId)),
    };
  });
}

// Sends a new sign-up OTP. The API needs `purpose`. It ignores `channel`
// for now (even "fax" passes) and doesn't report the channel it used, so
// the requested one is never echoed back as if it were used
async function sendSignUpOTP(
  phone: string,
  channel?: OTPChannel,
): Promise<OTPSent> {
  const res = await api.post<OTPSentResponse>(
    "/v1/auth/otp/send",
    { phone, purpose: "signup", ...(channel && { channel }) },
    GUEST,
  );
  return { message: res.message, channel: sentVia(res) };
}

// Resend the phone verification OTP, optionally on another channel
export async function resendOTP(
  phone: string,
  channel?: OTPChannel,
): Promise<ActionResult<OTPSent>> {
  return runAction(() =>
    sendSignUpOTP(phone, parseOTPChannel(channel)),
  );
}

// Verify the sign-up phone OTP; signs the user in on success
export async function verifyOTP(
  values: OTPVerifyFormData,
  callbackUrl?: string | null,
): Promise<ActionResult<{ message: string; redirectTo: string }>> {
  return runAction(async () => {
    const res = await api.post<TokenResponse>(
      "/v1/auth/otp/verify",
      {
        phone: values.phone,
        code: values.verification_code,
        purpose: "signup",
      },
      GUEST,
    );
    await startSession(res);

    // The verified phone is the primary one: its country becomes the
    // default browse country (remembered for URLs without a country)
    const home = await phoneCountry(values.phone);
    if (home) {
      (await cookies()).set(COUNTRY_COOKIE, home, {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
        sameSite: "lax",
      });
    }

    return {
      message: res.message,
      // A newly verified account lands on its account page, in its country
      redirectTo: safeCallbackUrl(
        typeof callbackUrl === "string" ? callbackUrl : null,
        localizePath(
          ACCOUNT_PATH,
          await resolveLocale(),
          home ?? (await getCountryCode()),
        ),
      ),
    };
  });
}

export type SignInResult =
  | { status: "signed-in"; message: string; redirectTo: string }
  // The phone isn't verified yet (the API answers 403 with the phone)
  // `message` says a code was sent, like after sign-up
  | ({ status: "unverified"; phone: string } & OTPSent)
  // Suspended or banned: go to the hold page (redirectTo is localized)
  | { status: "on-hold"; redirectTo: string };

type UnverifiedBody = {
  data?: {
    requires_phone_verification?: unknown;
    phone?: unknown;
    resend_in?: unknown;
  };
};

// A 403 for a number that still waits for its code:
// { requires_phone_verification: true, phone, resend_in }. Suspended and
// banned accounts get a 403 too, without these
function unverifiedAccount(
  error: unknown,
): { phone: string; codeSent: boolean } | undefined {
  if (!(error instanceof ForbiddenError)) return undefined;
  const data = (error.body as UnverifiedBody | undefined)?.data;
  if (data?.requires_phone_verification !== true) return undefined;
  if (typeof data.phone !== "string" || !data.phone.trim()) return undefined;

  return {
    // Verify and resend take the number with its "+"
    phone: "+" + data.phone.trim().replace(/^\+/, ""),
    // A resend_in means a code just went out (or one may not be asked
    // for yet), so sending another would only hit the 60 s limit
    codeSent: typeof data.resend_in === "number",
  };
}

// Makes sure a code is on its way before the OTP page, so its resend
// countdown matches a code that was really sent. A failure (e.g. a
// throttled resend) mustn't block the user: the page can still resend
async function sendVerificationCode(
  phone: string,
  fallbackMessage: string,
): Promise<OTPSent> {
  try {
    return await sendSignUpOTP(phone);
  } catch (error) {
    console.error("[auth] sending the verification code failed", error);
    return { message: fallbackMessage };
  }
}

async function toUnverified(
  account: { phone: string; codeSent: boolean },
  message: string,
): Promise<{ status: "unverified"; phone: string } & OTPSent> {
  return {
    status: "unverified",
    phone: account.phone,
    ...(account.codeSent
      ? { message }
      : await sendVerificationCode(account.phone, message)),
  };
}

// Sign In
export async function signIn(
  values: SignInFormData,
  callbackUrl?: string | null,
): Promise<ActionResult<SignInResult>> {
  return runAction(async (): Promise<SignInResult> => {
    try {
      const res = await api.post<TokenResponse>(
        "/v1/auth/login",
        { ...values, device_name: "web" },
        GUEST,
      );
      await startSession(res);
      return {
        status: "signed-in",
        message: res.message,
        redirectTo: await afterSignInUrl(callbackUrl),
      };
    } catch (error) {
      const account = unverifiedAccount(error);
      if (account) {
        return toUnverified(account, (error as ForbiddenError).message);
      }
      const hold = await toAccountHold(error);
      if (hold) return hold;
      // runAction turns everything else (422, 429 lockout) into an
      // ActionFailure carrying the API's message
      throw error;
    }
  });
}

export type GoogleSignInResult =
  | { status: "signed-in"; message: string; redirectTo: string }
  // A new Google account: send the same request again with a number
  | { status: "needs-phone"; message: string }
  // The number was claimed and a code sent: verify it like after sign-up
  | ({ status: "unverified"; phone: string } & OTPSent)
  | { status: "on-hold"; redirectTo: string };

type GoogleResponse = {
  message: string;
  data?: {
    token?: unknown;
    needs_phone?: unknown;
    requires_phone_verification?: unknown;
    phone?: unknown;
    user?: unknown;
  };
};

// Sign in (or up) with Google. `idToken` is the credential Google Identity
// Services returns. A known identity is signed in; a new one answers
// needs_phone, and the same call with `phone` + `country_id` claims the
// number and sends it a code (then Verify code with purpose signup).
// While the backend has Google turned off it answers 422 "not available
// yet", which the button shows as is
export async function signInWithGoogle(
  idToken: string,
  callbackUrl?: string | null,
  phone?: { phone: string; country_id: number },
): Promise<ActionResult<GoogleSignInResult>> {
  return runAction(async (): Promise<GoogleSignInResult> => {
    let res: GoogleResponse;
    try {
      res = await api.post<GoogleResponse>(
        "/v1/auth/social/google",
        {
          id_token: String(idToken),
          device_name: "web",
          ...(phone && {
            phone: String(phone.phone),
            country_id: Number(phone.country_id),
          }),
        },
        GUEST,
      );
    } catch (error) {
      const hold = await toAccountHold(error);
      if (hold) return hold;
      throw error;
    }

    if (readSessionTokens(res.data)) {
      await startSession(res);
      return {
        status: "signed-in",
        message: res.message,
        redirectTo: await afterSignInUrl(callbackUrl),
      };
    }

    if (res.data?.requires_phone_verification === true) {
      const number =
        (typeof res.data.phone === "string" && res.data.phone) ||
        primaryPhone(res.data.user);
      if (number) {
        return {
          status: "unverified",
          phone: "+" + number.replace(/^\+/, ""),
          message: res.message,
          channel: sentVia(res as OTPSentResponse),
        };
      }
    }

    return { status: "needs-phone", message: res.message };
  });
}

// The identifier as the API takes it: an email or an international number
// as is; a national number ("0530007451") gets the selected country's dial
// code, so forgot and reset send the same "+971530007451"
async function resetIdentifier(identifier: string): Promise<string> {
  const value = String(identifier).trim();
  if (value.includes("@") || value.startsWith("+")) return value;
  const country = await getSelectedCountry();
  return country ? internationalPhone(value, country.id) : value;
}

// Send the forgot-password OTP
export async function sendForgotPasswordOTP(
  values: ForgotPasswordFormData,
): Promise<ActionResult<{ message: string }>> {
  return runAction(async () => {
    const res = await api.post<MessageResponse>(
      "/v1/auth/password/forgot",
      { identifier: await resetIdentifier(values.identifier) },
      GUEST,
    );
    return { message: res.message };
  });
}

// Reset Password
export async function resetPassword(
  values: ResetPasswordFormData,
): Promise<ActionResult<{ message: string }>> {
  return runAction(async () => {
    const res = await api.post<MessageResponse>(
      "/v1/auth/password/reset",
      { ...values, identifier: await resetIdentifier(values.identifier) },
      GUEST,
    );
    return { message: res.message };
  });
}

// Ends this session on the API (access and refresh token, best effort),
// clears the cookies and returns the localized home URL. The caller loads
// it as a full page (see useSignOut): a redirect from here kept the cached
// layout, so the header still showed the signed-in user
// everywhere: POST /auth/logout-all instead, which ends every session of
// the account on every device (DH-20)
export async function signOut(everywhere = false): Promise<string> {
  // While the token still works: this browser stops getting the push
  await unregisterPushDevice();

  try {
    // The empty body matters: a POST without Content-Length is downgraded
    // to GET before it reaches the API, which then answers 405
    await api.post(everywhere === true ? "/v1/auth/logout-all" : "/v1/auth/logout", {}, { skipAuthRedirect: true });
  } catch (error) {
    // An expired token or an API hiccup shouldn't keep the user signed in
    console.error("[auth] logout request failed", error);
  }

  await clearSession();
  return localizePath(HOME_PATH, await resolveLocale(), await getCountryCode());
}
