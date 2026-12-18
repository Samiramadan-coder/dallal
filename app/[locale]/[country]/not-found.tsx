import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Footer from "@/components/shared/footer/footer";
import Header from "@/components/shared/header/header";
import NotFoundView from "@/components/shared/not-found-view";
import { getCountries } from "@/lib/api/global";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NotFound");
  return { title: t("metaTitle"), robots: { index: false, follow: true } };
}

// notFound() from any page of a live country (unknown store, listing…) and
// URLs that match no page (see [...rest]). Rendered inside the country
// layout, so the header and footer have their providers
export default async function NotFound() {
  const countries = await getCountries();

  return (
    <>
      <Header actLikeIsScroll countries={countries} />
      <main>
        <NotFoundView />
      </main>
      <Footer />
    </>
  );
}
