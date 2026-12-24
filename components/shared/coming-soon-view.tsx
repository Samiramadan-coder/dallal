"use client";

import { useState } from "react";
import { Bell, Clock } from "lucide-react";
import { useTranslations } from "next-intl";

import { isProduction } from "@/lib/env";
import { cn } from "@/lib/utils";
import WaitlistDialog from "@/components/shared/header/lazy-waitlist-dialog";
import type { Country } from "@/types/global";

// A coming-soon country can be browsed and signed up in (Apidog: only ID
// checks, new listings and sell requests answer 403 country_not_live). This
// bar says so and offers the waitlist the country switcher opens
export default function ComingSoonView({ country }: { country: Country }) {
  const t = useTranslations("ComingSoon");
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Room under the footer so the bar never hides its last line */}
      <div aria-hidden className="h-24" />
      <div
        role="status"
        // Above the test-environment strip (TestEnvBar) where it shows
        className={cn(
          "fixed inset-x-0 z-40",
          isProduction ? "bottom-0" : "bottom-6",
          "border-t border-[rgba(27,107,74,0.1)] bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur",
        )}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-3 text-center sm:justify-between sm:text-start">
          <div className="flex items-center gap-2">
            <Clock className="size-4 shrink-0 text-[#D9B55A]" aria-hidden />
            <p className="text-sm text-foreground">
              <span className="font-semibold">
                {t("title", { country: country.name })}
              </span>{" "}
              <span className="text-muted-foreground">
                {t("description", { country: country.name })}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-[#1B6B4A] px-4 py-2 text-sm font-semibold text-card-foreground hover:opacity-90"
          >
            <Bell className="size-4" aria-hidden />
            {t("notify")}
          </button>
        </div>
      </div>

      <WaitlistDialog country={open ? country : null} onOpenChange={setOpen} />
    </>
  );
}
