"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/i18n/navigation";

const EVERY_MS = 3000;
const TRIES = 10;

// While the payment is being confirmed (the gateway's webhook may land a
// little after the user is sent back), reloads the page's server data every
// few seconds. Once the result is known the page renders without this. After
// about 30 s it gives up and shows `slow`
export default function RefreshUntilSettled({ slow }: { slow: string }) {
  const router = useRouter();
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (tries >= TRIES) return;
    const id = setTimeout(() => {
      router.refresh();
      setTries((n) => n + 1);
    }, EVERY_MS);
    return () => clearTimeout(id);
  }, [tries, router]);

  if (tries < TRIES) return null;
  return (
    <p role="status" className="text-sm text-muted-foreground">
      {slow}
    </p>
  );
}
