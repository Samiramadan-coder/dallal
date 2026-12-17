"use client";

import { toast } from "@/lib/toast";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
} from "react";

import { signInWithGoogle } from "@/lib/auth";
import { otpVerifyHref } from "@/lib/auth-routes";
import { useRouter as useLocalizedRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Separator } from "@/components/ui/separator";

// Google Identity Services. Without a client id the button still shows
// (the ticket requires it) and says Google sign-in isn't available yet
const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const GIS_SRC = "https://accounts.google.com/gsi/client";

type GoogleId = {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    ux_mode?: "popup";
  }) => void;
  renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

function loadGis(): Promise<GoogleId> {
  if (window.google) return Promise.resolve(window.google.accounts.id);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = GIS_SRC;
    script.async = true;
    script.onload = () =>
      window.google
        ? resolve(window.google.accounts.id)
        : reject(new Error("GIS missing"));
    script.onerror = () => reject(new Error("GIS failed to load"));
    document.head.appendChild(script);
  });
}

// "or" divider + "Continue with Google", under the sign-in / sign-up forms
export default function GoogleSignIn({
  callbackUrl,
  onSignedIn,
  onLeave,
}: {
  callbackUrl?: string | null;
  // Modal mode (see AuthGateDialog): called instead of navigating
  onSignedIn?: () => void;
  // Modal mode: called before going to the suspended account's page
  onLeave?: () => void;
}) {
  const t = useTranslations("Auth.Forms");
  const locale = useLocale();
  // `redirectTo` is already localized, so it skips next-intl's router
  const router = useRouter();
  // For unprefixed paths like the OTP page
  const localizedRouter = useLocalizedRouter();
  const googleButtonRef = useRef<HTMLDivElement>(null);
  // Google's own button replaces ours once the script is ready
  const [gisReady, setGisReady] = useState(false);
  const [pending, startTransition] = useTransition();

  // An effect event, so the GIS callback always sees the latest props
  const onCredential = useEffectEvent((idToken: string) =>
    startTransition(async () => {
      const result = await signInWithGoogle(idToken, callbackUrl);
      if (!result.ok) {
        // e.g. 422 "Google sign-in isn't available yet"
        toast.error(result.message);
        return;
      }

      const { data } = result;
      switch (data.status) {
        case "signed-in":
          toast.success(data.message);
          if (onSignedIn) onSignedIn();
          else router.push(data.redirectTo);
          return;
        case "on-hold":
          // Suspended or banned: the hold page says why
          onLeave?.();
          router.push(data.redirectTo);
          return;
        case "unverified":
          // Only after a number was sent with the id_token; not reachable
          // until the needs-phone step below exists
          toast.success(data.message);
          localizedRouter.push(
            otpVerifyHref(data.phone, callbackUrl, data.channel),
          );
          return;
        case "needs-phone":
          // TODO: a new Google account must add a number: ask for phone +
          // country, then call signInWithGoogle(idToken, callbackUrl,
          // { phone, country_id }). Needs a design for that step
          toast.info(data.message);
          return;
      }
    }),
  );

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;

    loadGis()
      .then((gis) => {
        const parent = googleButtonRef.current;
        if (cancelled || !parent) return;
        gis.initialize({
          client_id: CLIENT_ID,
          ux_mode: "popup",
          callback: ({ credential }) =>
            credential && onCredential(credential),
        });
        gis.renderButton(parent, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "rectangular",
          text: "continue_with",
          locale,
          width: Math.min(parent.offsetWidth || 400, 400),
        });
        setGisReady(true);
      })
      .catch((error) => console.error("[auth] Google sign-in", error));

    return () => {
      cancelled = true;
    };
  }, [locale]);

  return (
    <div className="mt-5 w-full space-y-5">
      <div className="flex items-center gap-3">
        <Separator className="flex-1 bg-[rgba(27,107,74,0.12)]" />
        <span className="text-xs text-muted-foreground">{t("or")}</span>
        <Separator className="flex-1 bg-[rgba(27,107,74,0.12)]" />
      </div>

      <div
        ref={googleButtonRef}
        className={gisReady ? "flex justify-center" : "hidden"}
      />

      {!gisReady && (
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          // No client id (or the script failed): nothing to sign in with yet
          onClick={() => toast.info(t("googleUnavailable"))}
          className="h-11.5 w-full flex items-center justify-center gap-3 py-3 rounded-xl border border-[rgba(27,107,74,0.18)] bg-white hover:bg-card-foreground text-sm font-semibold hover:border-[rgba(27,107,74,0.35)] shadow-sm"
        >
          {pending ? <Spinner /> : <GoogleIcon />}
          {t("continueWithGoogle")}
        </Button>
      )}

      {gisReady && pending && (
        <div className="flex justify-center">
          <Spinner />
        </div>
      )}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.4-.18-2.07H12v3.91h5.38a4.6 4.6 0 0 1-2 3.02v2.54h3.24c1.9-1.75 2.98-4.33 2.98-7.4Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.97-.9 6.62-2.43l-3.24-2.54c-.9.6-2.05.96-3.38.96-2.61 0-4.82-1.76-5.61-4.13H3.04v2.62A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.39 13.86A6 6 0 0 1 6.08 12c0-.65.11-1.28.31-1.86V7.52H3.04A10 10 0 0 0 2 12c0 1.61.38 3.14 1.04 4.48l3.35-2.62Z"
      />
      <path
        fill="#EA4335"
        d="M12 6.01c1.47 0 2.78.5 3.82 1.49l2.86-2.86A9.62 9.62 0 0 0 12 2a10 10 0 0 0-8.96 5.52l3.35 2.62C7.18 7.77 9.39 6.01 12 6.01Z"
      />
    </svg>
  );
}
