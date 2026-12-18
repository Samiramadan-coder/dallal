import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import type { HelpArticle, HelpArticles, StaticPage, StaticPageSlug } from "@/types/content";

import { api, type RequestOptions } from "./client";
import { NotFoundError } from "./errors";
import { getCountryCode } from "./selected-country";

// Admin-managed and the same for everyone: public (no token) and cached,
// per language (Accept-Language) and URL. Refresh early with
// revalidateTag("pages") / revalidateTag("help")
const PAGES: RequestOptions = { auth: false, next: { revalidate: 600, tags: ["pages"] } };
const HELP: RequestOptions = { auth: false, next: { revalidate: 300, tags: ["help"] } };

const fetchPage = cache(
  async (slug: StaticPageSlug, country: string): Promise<StaticPage | null | undefined> => {
    try {
      const res = await api.get<{ data: StaticPage }>(`/v1/pages/${slug}`, {
        ...PAGES,
        query: { country },
      });
      return res.data;
    } catch (error) {
      unstable_rethrow(error);
      if (error instanceof NotFoundError) return null;
      console.error(`[content] failed to load the ${slug} page (${country})`, error);
      return undefined;
    }
  },
);

// The URL country's version of a page, else the one for every country.
// null = the admin hasn't published it, undefined = couldn't be loaded
export async function getStaticPage(slug: StaticPageSlug): Promise<StaticPage | null | undefined> {
  return fetchPage(slug, (await getCountryCode()).toUpperCase());
}

// Published articles (excerpts) and the topics that have articles. The API
// does the search and the topic filter. null = couldn't be loaded
export const getHelpArticles = cache(
  async (topic?: string, q?: string): Promise<HelpArticles | null> => {
    try {
      const res = await api.get<{ data: HelpArticles }>("/v1/help/articles", {
        ...HELP,
        query: { topic: topic || undefined, q: q || undefined },
      });
      return { topics: res.data.topics ?? [], data: res.data.data ?? [] };
    } catch (error) {
      unstable_rethrow(error);
      console.error("[content] failed to load the help articles", error);
      return null;
    }
  },
);

// One published article. null = not found (or a draft), undefined = couldn't be loaded
export const getHelpArticle = cache(
  async (slug: string): Promise<HelpArticle | null | undefined> => {
    try {
      const res = await api.get<{ data: HelpArticle }>(
        `/v1/help/articles/${encodeURIComponent(slug)}`,
        HELP,
      );
      return res.data;
    } catch (error) {
      unstable_rethrow(error);
      if (error instanceof NotFoundError) return null;
      console.error(`[content] failed to load help article ${slug}`, error);
      return undefined;
    }
  },
);
