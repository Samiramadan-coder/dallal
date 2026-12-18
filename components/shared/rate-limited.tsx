"use client";

import { useEffect, useState } from "react";
import { Hourglass } from "lucide-react";
import { useTranslations } from "next-intl";

// "Too many attempts": counts down, then reloads the page the visitor was
// on. A full load, not a client navigation, so the layouts (and the signed-in
// user in the header) are read again instead of kept from this page
export default function RateLimited({
  seconds,
  returnTo,
}: {
  seconds: number;
  // A full path, with locale and country
  returnTo: string;
}) {
  const t = useTranslations("RateLimit");
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    const timer = setInterval(
      () => setRemaining((value) => Math.max(value - 1, 0)),
      1000,
    );
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (remaining === 0) window.location.replace(returnTo);
  }, [remaining, returnTo]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-card-foreground px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-[rgba(217,181,90,0.15)]">
          <Hourglass className="size-6 text-[#D9B55A]" aria-hidden />
        </div>
        <p className="mb-1 font-mono text-xs text-muted-foreground">429</p>
        <h1 className="mb-2 text-lg font-bold text-foreground">{t("title")}</h1>
        <p className="mb-6 text-sm leading-relaxed text-muted-foreground" role="status">
          {t("description", { seconds: remaining })}
        </p>
        <button
          type="button"
          disabled={remaining > 0}
          onClick={() => window.location.replace(returnTo)}
          className="inline-flex items-center justify-center rounded-lg bg-[#1B6B4A] px-5 py-2.5 text-sm font-semibold text-card-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t("retry")}
        </button>
      </div>
    </main>
  );
}
