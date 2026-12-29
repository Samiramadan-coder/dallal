import { getLocale, getTranslations } from "next-intl/server";

import MarkdownInline from "@/components/reusable/markdown-inline";
import { headingFont } from "@/constants/marketplace";
import { cn } from "@/lib/utils";

// The About page's title and opening paragraph, as the admin wrote them
export default async function Hero({ title, lead }: { title: string; lead: string | null }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("About")]);

  return (
    <section className="mt-30 bg-card pb-14 pt-12 md:pt-16">
      <div className="mx-auto max-w-4xl px-6">
        <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.25em] text-primary">
          {t("eyebrow")}
        </p>
        <h1
          className={cn(
            headingFont(locale),
            "text-balance text-4xl font-bold leading-tight text-card-foreground md:text-5xl",
          )}
        >
          {title}
        </h1>
        {lead && (
          <p className="mt-5 max-w-2xl text-pretty leading-relaxed text-card-foreground/80 [&_a]:text-primary [&_strong]:text-card-foreground">
            <MarkdownInline text={lead} />
          </p>
        )}
      </div>
    </section>
  );
}
