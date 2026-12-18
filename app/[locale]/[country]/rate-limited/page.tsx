import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "next-intl";

import RateLimited from "@/components/shared/rate-limited";
import { HOME_PATH, localizePath, safeCallbackUrl } from "@/lib/auth-routes";

const DEFAULT_SECONDS = 60;
const MAX_SECONDS = 300;

type Props = {
  params: Promise<{ locale: Locale; country: string }>;
  searchParams: Promise<{ retry?: string; callbackUrl?: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("RateLimit");
  return { title: t("metaTitle"), robots: { index: false, follow: false } };
}

// Where a page lands when the API answers 429 (see lib/api/rate-limit).
// Outside the route groups on purpose: no header, so nothing here looks
// signed out while the API still refuses. The API client never redirects
// from this page, so its layouts' calls can't loop
export default async function Page({ params, searchParams }: Props) {
  const [{ locale, country }, { retry, callbackUrl }] = await Promise.all([
    params,
    searchParams,
  ]);
  const seconds = Math.min(
    Math.max(Math.ceil(Number(retry)) || DEFAULT_SECONDS, 1),
    MAX_SECONDS,
  );

  return (
    <RateLimited
      seconds={seconds}
      returnTo={safeCallbackUrl(callbackUrl, localizePath(HOME_PATH, locale, country))}
    />
  );
}
