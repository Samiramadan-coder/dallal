import { getLocale, getTranslations } from "next-intl/server";

import MarkdownInline from "@/components/reusable/markdown-inline";
import { headingFont } from "@/constants/marketplace";
import { cn } from "@/lib/utils";

// The About page's title and opening paragraph, as the admin wrote them
export default async function Hero({ title, lead }: { title: string; lead: string | null }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Seo.site")]);

  return (
    <section className="relative mt-30 overflow-hidden bg-card pb-24 pt-14 md:pb-28 md:pt-20">
      <span
        aria-hidden
        className="absolute -end-24 -top-24 size-96 rounded-full border border-primary/15"
      />
      <span
        aria-hidden
        className="absolute -end-8 -top-40 size-96 rounded-full border border-primary/10"
      />
      <div className="relative mx-auto max-w-5xl px-6 text-center">
        <p className="mb-4 text-xs font-bold tracking-widest text-primary">{t("name")}</p>
        <h1
          className={cn(
            headingFont(locale),
            "text-balance text-4xl font-bold leading-tight text-card-foreground md:text-5xl",
          )}
        >
          {title}
        </h1>
        {lead && (
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-card-foreground/80 md:text-lg [&_a]:text-primary [&_strong]:text-card-foreground">
            <MarkdownInline text={lead} />
          </p>
        )}
      </div>
    </section>
  );
}
