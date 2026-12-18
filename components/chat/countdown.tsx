"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

// Time left until `until`, to the minute. Starts after mount: the server's
// clock and the reader's differ
export default function Countdown({ until }: { until: string }) {
  const t = useTranslations("Account.offers");
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 60_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  if (now === null) return null;
  const minutes = Math.floor((new Date(until).getTime() - now) / 60_000);
  if (minutes < 0) return null;
  return <span>({t("timeLeft", { hours: Math.floor(minutes / 60), minutes: minutes % 60 })})</span>;
}
