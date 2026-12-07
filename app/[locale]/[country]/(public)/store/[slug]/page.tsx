import type { Metadata } from "next";
import { Store } from "lucide-react";
import { getTranslations } from "next-intl/server";

// A store's public page. Placeholder for now: kept out of search results
// until it has real content. The segment takes the store's slug (public
// links) or its id (the owner's avatar menu) until the API settles on one
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("StorePage");
  return {
    title: t("title"),
    robots: { index: false, follow: false },
  };
}

export default async function Page() {
  const t = await getTranslations("StorePage");

  return (
    <div className="min-h-screen bg-card-foreground text-foreground">
      <div className="mx-auto mt-30 max-w-3xl px-4 py-16 sm:px-6 md:py-24">
        <div className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-16 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#fbf5e6] text-[#C9A24D]">
            <Store className="size-5" aria-hidden />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-[#1A1A14] ltr:font-playfair">
            {t("title")}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("description")}
          </p>
        </div>
      </div>
    </div>
  );
}
