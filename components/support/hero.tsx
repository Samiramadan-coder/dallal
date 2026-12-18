import { getLocale, getTranslations } from "next-intl/server";

import { headingFont } from "@/constants/marketplace";
import { cn } from "@/lib/utils";

// `as`: "p" on pages whose own title is the h1 (a help article)
export default async function SupportHero({ as: Title = "h1" }: { as?: "h1" | "p" }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Support.hero")]);

  return (
    <section className="mt-30 bg-card pb-14 pt-12 md:pt-16">
      <div className="mx-auto max-w-3xl px-6">
        <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.25em] text-primary">
          {t("eyebrow")}
        </p>
        <Title
          className={cn(
            headingFont(locale),
            "text-balance text-4xl font-bold leading-tight text-card-foreground md:text-5xl",
          )}
        >
          {t("title")}
        </Title>
      </div>
    </section>
  );
}
