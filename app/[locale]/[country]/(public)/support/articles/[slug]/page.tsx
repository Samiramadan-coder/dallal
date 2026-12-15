import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import HelpArticleView from "@/components/support/help-article-view";
import SupportHero from "@/components/support/hero";
import { getHelpArticle } from "@/lib/api/content";
import { markdownExcerpt } from "@/lib/markdown";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getHelpArticle((await params).slug);
  if (!article) return { title: (await getTranslations("Support.meta"))("title") };
  return { title: article.title, description: markdownExcerpt(article.body) };
}

export default async function Page({ params }: Props) {
  const article = await getHelpArticle((await params).slug);
  // A draft or a removed article is a 404; a failed load throws to the error page
  if (article === null) notFound();
  if (!article) throw new Error("The help article couldn't be loaded");

  return (
    <div className="bg-[#f8f4ec] pb-20">
      <SupportHero as="p" />
      <div className="mx-auto max-w-3xl px-6 pt-10">
        <HelpArticleView article={article} />
      </div>
    </div>
  );
}
