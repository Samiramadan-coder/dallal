"use client";

import { useEffect, useRef, useState } from "react";
import { ScanEyeIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/link";
import { startViewAs } from "@/lib/view-as";
import { Spinner } from "@/components/ui/spinner";

// Reads the token from #token=…, drops it from the address bar and history,
// starts the read-only session and loads the user's account. A full load,
// so the whole site (header, banner) renders as the user
export default function ViewAsStart() {
  const t = useTranslations("ViewAs");
  const [error, setError] = useState<string | null>(null);
  // Strict Mode runs effects twice in development: start once
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const token = new URLSearchParams(window.location.hash.slice(1)).get(
      "token",
    );
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );

    if (!token) {
      // Set from an effect that runs once, after the fragment is read
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError(t("missing"));
      return;
    }

    startViewAs(token).then((result) => {
      if (result.ok) window.location.replace(result.data.redirectTo);
      else setError(result.message);
    });
  }, [t]);

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background px-6 text-center text-card-foreground">
      <div
        aria-hidden
        className="flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary"
      >
        <ScanEyeIcon className="size-6" />
      </div>
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      {error ? (
        <>
          <p
            role="alert"
            className="max-w-sm text-sm text-pretty text-muted-foreground"
          >
            {error}
          </p>
          <Link
            href="/"
            className="text-sm text-primary underline-offset-4 hover:underline"
          >
            {t("home")}
          </Link>
        </>
      ) : (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner />
          {t("starting")}
        </p>
      )}
    </div>
  );
}
