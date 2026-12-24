import type { Metadata } from "next";
import { notFound } from "next/navigation";

import Hero from "@/components/about/hero";
import Story from "@/components/about/story";
import { getStaticPage } from "@/lib/api/content";
import { markdownExcerpt } from "@/lib/markdown";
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

  return (
    <div className="bg-card-foreground">
      <Hero title={page.title} />
      <Story body={page.body} />
    </div>
  );
}
