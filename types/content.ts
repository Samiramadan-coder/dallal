// Admin-managed content: static pages and help center articles (DH-112)

export const STATIC_PAGE_SLUGS = ["terms", "privacy", "about"] as const;
export type StaticPageSlug = (typeof STATIC_PAGE_SLUGS)[number];

export type StaticPage = {
  id: number;
  slug: StaticPageSlug;
  slug_label: string;
  // null = the version for every country
  country: string | null;
  title: string;
  // Markdown
  body: string;
  updated_at: string;
};

export type HelpTopic = { key: string; label: string; articles: number };

export type HelpArticleSummary = {
  id: number;
  slug: string;
  topic: string;
  topic_label: string;
  title: string;
  excerpt: string;
};

export type HelpArticles = { topics: HelpTopic[]; data: HelpArticleSummary[] };

export type HelpArticle = Omit<HelpArticleSummary, "excerpt"> & {
  // Markdown
  body: string;
  updated_at: string;
};
