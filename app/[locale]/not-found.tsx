import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import NotFoundView from "@/components/shared/not-found-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NotFound");
  return { title: t("metaTitle"), robots: { index: false, follow: true } };
}

// notFound() from the country layout (a country that isn't live). There is
// no country here, so no header: the links go to the remembered country
export default function NotFound() {
  return (
    <main>
      <NotFoundView />
    </main>
  );
}
