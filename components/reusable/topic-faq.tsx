import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import FaqJsonLd from "@/components/support/faq-json-ld";
import { Accordion } from "@/components/ui/accordion";
import { SUPPORT_HREF, helpArticleHref } from "@/constants/support";
import { Link } from "@/i18n/navigation";
import { getHelpArticles } from "@/lib/api/content";
import { cn } from "@/lib/utils";

import EyeBrow from "./eye-brow";
import FaqQuestion from "./faq-question";
import Title from "./title";

// One help center topic's questions (GET /v1/help/articles?topic=), on the
// page they belong to. Nothing shows when the topic has no published
// articles or they couldn't be loaded
export default async function TopicFaq({
  topic,
  eyebrow,
  title,
  className,
}: {
  topic: string;
  eyebrow: string;
  title: string;
  className?: string;
}) {
  const [articles, t] = await Promise.all([
    getHelpArticles(topic),
    getTranslations("Support.faq"),
  ]);
  const items = (articles?.data ?? []).map((a) => ({
    key: a.slug,
    question: a.title,
    answer: a.excerpt,
    href: helpArticleHref(a.slug),
  }));
  if (items.length === 0) return null;

  return (
    <section className={cn("bg-white py-20 text-foreground lg:py-28", className)}>
      <FaqJsonLd entries={items} />
      <div className="container max-w-3xl">
        <div className="text-center">
          <EyeBrow>{eyebrow}</EyeBrow>
          <Title>{title}</Title>
        </div>

        <Accordion type="single" collapsible className="mt-14 w-full">
          {items.map((item) => (
            <FaqQuestion
              key={item.key}
              value={item.key}
              question={item.question}
              answer={item.answer}
              href={item.href}
              more={t("readArticle")}
            />
          ))}
        </Accordion>

        <Link
          href={{ pathname: SUPPORT_HREF, query: { topic } }}
          className="mx-auto mt-10 flex w-fit items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
        >
          {t("seeAll")}
          <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
        </Link>
      </div>
    </section>
  );
}
