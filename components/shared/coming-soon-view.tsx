"use client";

import { useState } from "react";
import { Bell, Clock } from "lucide-react";
import { useTranslations } from "next-intl";

import WaitlistDialog from "@/components/shared/header/lazy-waitlist-dialog";
import type { Country } from "@/types/global";

// What a coming-soon country's URL shows instead of a 404 (DH-170): it's not
// open yet, with the same "notify me" waitlist the country switcher opens
export default function ComingSoonView({ country }: { country: Country }) {
  const t = useTranslations("ComingSoon");
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-card-foreground px-4 pt-30 pb-16">
      <div className="w-full max-w-md rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-[rgba(217,181,90,0.15)]">
          <Clock className="size-6 text-[#D9B55A]" aria-hidden />
        </div>
        <h1 className="mb-2 text-lg font-bold text-foreground">
          {t("title", { country: country.name })}
        </h1>
        <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
          {t("description", { country: country.name })}
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1B6B4A] px-5 py-2.5 text-sm font-semibold text-card-foreground hover:opacity-90"
        >
          <Bell className="size-4" aria-hidden />
          {t("notify")}
        </button>
      </div>

      <WaitlistDialog
        country={open ? country : null}
        onOpenChange={setOpen}
      />
    </div>
  );
}
