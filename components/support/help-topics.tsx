import { getTranslations } from "next-intl/server";

import { SUPPORT_HREF } from "@/constants/support";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { HelpTopic } from "@/types/content";

// Only sets ?topic= (keeping ?q=): the API does the filtering
export default async function HelpTopics({
  topics,
  current,
  query,
}: {
  topics: HelpTopic[];
  current?: string;
  query: string;
}) {
  if (topics.length < 2 && !current) return null;
  const t = await getTranslations("Support.faq");
  const href = (topic?: string) => ({
    pathname: SUPPORT_HREF,
    query: { ...(query ? { q: query } : {}), ...(topic ? { topic } : {}) },
  });

  return (
    <nav aria-label={t("topics")} className="mb-5 flex flex-wrap gap-2">
      {[undefined, ...topics].map((topic) => {
        const active = topic?.key === current;
        return (
          <Link
            key={topic?.key ?? "all"}
            href={href(topic?.key)}
            scroll={false}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors",
              active
                ? "border-[#0F4A31] bg-[#0F4A31] text-white"
                : "border-[#e2d9c6] bg-white text-muted-foreground hover:text-[#1B6B4A]",
            )}
          >
            {topic ? topic.label : t("allTopics")}
            {topic && <span className="ms-1.5 opacity-60">{topic.articles}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
