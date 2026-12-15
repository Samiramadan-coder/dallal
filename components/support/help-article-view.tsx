import { ArrowLeft, LifeBuoy } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";

import MarkdownContent from "@/components/reusable/markdown-content";
import { headingFont } from "@/constants/marketplace";
import { SUPPORT_HREF } from "@/constants/support";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { HelpArticle } from "@/types/content";

// One help center article, then a way to contact support
export default async function HelpArticleView({ article }: { article: HelpArticle }) {
  const [locale, t, format] = await Promise.all([
    getLocale(),
    getTranslations("Support.article"),
    getFormatter(),
  ]);
  const font = headingFont(locale);

  return (
    <article>
      <Link
        href={SUPPORT_HREF}
        className="mb-6 flex w-fit items-center gap-1.5 text-sm font-semibold text-[#1B6B4A] hover:underline"
      >
        <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" />
        {t("back")}
      </Link>

      <div className="rounded-2xl border border-[#e8e1d3] bg-white px-5 py-8 sm:px-8">
        <Link
          href={{ pathname: SUPPORT_HREF, query: { topic: article.topic } }}
          className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1B6B4A] hover:underline"
        >
          {article.topic_label}
        </Link>
        <h1 className={cn(font, "mt-2 text-3xl font-bold leading-snug text-foreground")}>
          {article.title}
        </h1>
        <p className="mt-2 text-xs text-muted-foreground">
          {t("updated", {
            date: format.dateTime(new Date(article.updated_at), { dateStyle: "long" }),
          })}
        </p>
        <div className="mt-6 border-t border-[#efe8db] pt-6">
          <MarkdownContent body={article.body} font={font} />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#0F4A31] px-6 py-5 text-white">
        <div className="flex items-center gap-3">
          <LifeBuoy aria-hidden className="size-5 shrink-0 text-[#C9A24A]" />
          <p className="text-sm">{t("stillNeedHelp")}</p>
        </div>
        <Link
          href={`${SUPPORT_HREF}#contact`}
          className="rounded-full bg-white px-5 py-2 text-sm font-bold text-[#0F4A31] hover:bg-[#f8f4ec]"
        >
          {t("contact")}
        </Link>
      </div>
    </article>
  );
}
