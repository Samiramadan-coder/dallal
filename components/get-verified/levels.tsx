import { Check, ShieldCheck, Smartphone, Store } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import GatedLink from "@/components/auth/gated-link";
import { headingFont } from "@/constants/marketplace";
import { Link } from "@/i18n/navigation";
import { OPEN_STORE_HREF } from "@/lib/store-application";
import { cn } from "@/lib/utils";

const LEVELS = [
  { key: "phone", icon: Smartphone, href: null },
  { key: "individual", icon: ShieldCheck, href: "/verify" },
  { key: "store", icon: Store, href: OPEN_STORE_HREF },
] as const;

const POINTS = ["first", "second", "third"] as const;

// The three levels of verification and what each one lets you do
export default async function Levels() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("GetVerified")]);
  const font = headingFont(locale);

  return (
    <div className="mx-auto max-w-5xl px-6 pt-10">
      <h2 className="sr-only">{t("levelsTitle")}</h2>
      <ul className="grid gap-5 md:grid-cols-3">
        {LEVELS.map(({ key, icon: Icon, href }, i) => (
          <li key={key} className="flex flex-col rounded-2xl border border-[#e8e1d3] bg-white p-6 shadow-sm">
            <span className="mb-5 flex size-11 items-center justify-center rounded-xl bg-card text-primary">
              <Icon aria-hidden className="size-5" />
            </span>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
              {t("level", { number: i + 1 })}
            </p>
            <h3 className={cn(font, "mt-1 text-xl font-bold text-foreground")}>{t(`${key}.title`)}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{t(`${key}.who`)}</p>
            <ul className="mb-8 mt-5 space-y-3">
              {POINTS.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#4A4840]">
                  <Check aria-hidden className="mt-1 size-3.5 shrink-0 text-[#1B6B4A]" />
                  {t(`${key}.${point}`)}
                </li>
              ))}
            </ul>
            {href ? (
              // An account is enough: these pages are how you get verified
              <GatedLink
                href={href}
                requires="signIn"
                className="mt-auto flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#0F4A31] text-sm font-bold text-white hover:opacity-90"
              >
                {t(`${key}.action`)}
              </GatedLink>
            ) : (
              <p className="mt-auto flex h-11 items-center text-sm font-semibold text-[#1B6B4A]">
                {t(`${key}.action`)}
              </p>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        {t("note")}{" "}
        <Link href="/packages" className="font-semibold text-[#1B6B4A] hover:underline">
          {t("plans")}
        </Link>
      </p>
    </div>
  );
}
