import { getLocale, getTranslations } from "next-intl/server";

import { headingFont } from "@/constants/marketplace";
import { cn } from "@/lib/utils";

export default async function Hero() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("GetVerified")]);

  return (
    <section className="mt-30 bg-card pb-16 pt-12 text-center md:pt-16">
      <div className="mx-auto max-w-2xl px-6">
        <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.25em] text-primary">
          {t("eyebrow")}
        </p>
        <h1
          className={cn(
            headingFont(locale),
            "text-balance text-4xl font-bold leading-tight text-card-foreground md:text-5xl",
          )}
        >
          {t("title")}
        </h1>
        <p className="mt-5 text-pretty leading-relaxed text-card-foreground/80">{t("intro")}</p>
      </div>
    </section>
  );
}
