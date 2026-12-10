import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import ViewAsStart from "@/components/view-as/view-as-start";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ViewAs");
  return { title: t("title"), robots: { index: false, follow: false } };
}

// Opened by the admin dashboard's "View as user" with a read-only token in
// the URL fragment (#token=…), which never reaches a server. The client
// reads it and starts the session
export default function Page() {
  return (
    <main>
      <ViewAsStart />
    </main>
  );
}
