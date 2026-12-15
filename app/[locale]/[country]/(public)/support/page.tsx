import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import SupportContact from "@/components/support/contact";
import FaqSearch from "@/components/support/faq-search";
import HelpArticles from "@/components/support/help-articles";
import SupportHero from "@/components/support/hero";
import MyTickets from "@/components/support/my-tickets";
import { getHelpArticles } from "@/lib/api/content";

type Param = string | string[] | undefined;
type Props = { searchParams: Promise<{ q?: Param; topic?: Param }> };

const one = (value: Param) => (typeof value === "string" ? value.trim() : "");

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Support.meta");
  return { title: t("title"), description: t("description") };
}

export default async function Page({ searchParams }: Props) {
  const params = await searchParams;
  const query = one(params.q);
  const topic = one(params.topic) || undefined;
  const articles = await getHelpArticles(topic, query);

  return (
    <div className="bg-[#f8f4ec] pb-20">
      <SupportHero />
      <div className="mx-auto max-w-3xl px-6 pt-10">
        <FaqSearch />
        <HelpArticles articles={articles} query={query} topic={topic} />
        <SupportContact />
        <MyTickets />
      </div>
    </div>
  );
}
