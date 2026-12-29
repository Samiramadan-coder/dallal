import type { Metadata } from "next";
import { notFound } from "next/navigation";

import Countries from "@/components/about/countries";
import Hero from "@/components/about/hero";
import Story from "@/components/about/story";
import { getStaticPage } from "@/lib/api/content";
import { markdownExcerpt, parseMarkdown } from "@/lib/markdown";
import { withSeo } from "@/lib/seo-metadata";

// The admin's About page for the URL country. Not published → 404,
// couldn't be loaded → the error page
async function loadAbout() {
  const page = await getStaticPage("about");
  if (page === undefined) throw new Error("The about page couldn't be loaded");
  if (!page?.body.trim()) notFound();
  return page;
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await loadAbout();
  // The admin's SEO wording (GET /v1/seo) first, else the page's own
  return withSeo("about", { title: page.title, description: markdownExcerpt(page.body) });
}

export default async function Page() {
  const page = await loadAbout();
  const { intro, sections } = parseMarkdown(page.body);
  // The opening paragraph sits under the title, when more text follows it
  const [first, ...rest] = intro;
  const lead = first?.type === "p" && (rest.length || sections.length) ? first.text : null;

  return (
    <div className="bg-[#f9f6ef]">
      <Hero title={page.title} lead={lead} />
      <Story intro={lead ? rest : intro} sections={sections} />
      <Countries white={sections.length % 2 === 1} />
    </div>
  );
}
