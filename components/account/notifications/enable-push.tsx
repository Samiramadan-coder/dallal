"use client";

import { BellRing } from "lucide-react";
import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";

import { usePush } from "@/components/notifications/use-push";
import { Spinner } from "@/components/ui/spinner";

// Asks for browser notifications. Only shown while the browser hasn't been
// asked yet, or was told no (then it says how to undo that)
export default function EnablePush() {
  const t = useTranslations("Notifications.push");
  const { state, enable } = usePush();
  const [pending, startTransition] = useTransition();

  if (state !== "default" && state !== "denied") return null;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#efe0b8] bg-[#fdf8ec] p-4">
      <BellRing className="size-5 shrink-0 text-[#C9A24D]" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">{t("title")}</p>
        <p className="text-xs text-muted-foreground">{t(state === "denied" ? "blocked" : "description")}</p>
      </div>
      {state === "default" && (
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const ok = await enable();
              if (ok) toast.success(t("enabled"));
              else if (Notification.permission === "granted") toast.error(t("failed"));
            })
          }
          className="inline-flex items-center gap-2 rounded-lg bg-[#1B6B4A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#165a3e] disabled:opacity-60"
        >
          {pending && <Spinner />}
          {t("enable")}
        </button>
      )}
    </div>
  );
}
