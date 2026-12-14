"use client";

import { useLocale } from "next-intl";

// In the visitor's own time zone, which the server doesn't know
export default function AppointmentTime({ at }: { at: string }) {
  const locale = useLocale();
  return (
    <time dateTime={at} suppressHydrationWarning>
      {new Intl.DateTimeFormat(locale === "ar" ? "ar-u-nu-latn" : locale, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(at))}
    </time>
  );
}
