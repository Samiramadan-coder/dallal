import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import Hero from "@/components/get-verified/hero";
import Levels from "@/components/get-verified/levels";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("GetVerified");
  const title = t("metaTitle");
  const description = t("intro");
  return { title, description, openGraph: { title, description } };
}

// /get-verified: the public page on how verification works. The camera flow
// itself is /verify (signed-in users)
export default function Page() {
  return (
    <div className="bg-[#f9f6ef] pb-16">
      <Hero />
      <Levels />
    </div>
  );
}
