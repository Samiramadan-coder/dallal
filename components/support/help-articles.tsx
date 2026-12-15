import { getLocale, getTranslations } from "next-intl/server";

import { headingFont } from "@/constants/marketplace";
import { helpArticleHref } from "@/constants/support";
import { cn } from "@/lib/utils";
import type { HelpArticles as Articles } from "@/types/content";

import FaqGroup, { type FaqEntry } from "./faq-group";
import FaqJsonLd from "./faq-json-ld";
import HelpTopics from "./help-topics";

// The admin's help center articles (GET /v1/help/articles), grouped by topic.
// The API already applied ?q= and ?topic=. null = couldn't be loaded
export default async function HelpArticles({
  articles,
  query,
  topic,
}: {
  articles: Articles | null;
  query: string;
  topic?: string;
}) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Support")]);
  const filtered = Boolean(query || topic);
  const heading = (
    <h2
      id="support-faq"
      className={cn(headingFont(locale), "mb-5 text-2xl font-bold text-foreground")}
    >
      {t("faq.title")}
    </h2>
  );

  if (!articles) {
    return (
      <section aria-labelledby="support-faq" className="mt-10">
        {heading}
        <Empty>{t("faq.unavailable")}</Empty>
      </section>
    );
  }

  // In the order of the topics list, then any topic it doesn't name
  const order = articles.topics.map((tp) => tp.key);
  const groups = new Map<string, { title: string; items: FaqEntry[] }>();
  for (const a of [...articles.data].sort(
    (x, y) => rank(order, x.topic) - rank(order, y.topic),
  )) {
    const group = groups.get(a.topic) ?? { title: a.topic_label, items: [] };
    group.items.push({ key: a.slug, question: a.title, answer: a.excerpt, href: helpArticleHref(a.slug) });
    groups.set(a.topic, group);
  }

  return (
    <section aria-labelledby="support-faq" className="mt-10">
      {!filtered && <FaqJsonLd entries={[...groups.values()].flatMap((g) => g.items)} />}
      {heading}
      <HelpTopics topics={articles.topics} current={topic} query={query} />

      {groups.size === 0 ? (
        <Empty>
          {query ? t("search.noResults", { query }) : t(topic ? "faq.empty" : "faq.none")}
        </Empty>
      ) : (
        <div className="flex flex-col gap-7">
          {[...groups].map(([key, g]) => (
            <FaqGroup
              key={key}
              id={key}
              title={g.title}
              items={g.items}
              expanded={Boolean(query)}
              more={t("faq.readArticle")}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-[#e2d9c6] bg-white/60 px-5 py-8 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}

function rank(order: string[], key: string): number {
  const i = order.indexOf(key);
  return i === -1 ? order.length : i;
}
