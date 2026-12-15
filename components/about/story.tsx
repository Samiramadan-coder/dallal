import { getLocale } from "next-intl/server";

import MarkdownContent from "@/components/reusable/markdown-content";
import { headingFont } from "@/constants/marketplace";

// The About text the admin writes (GET /v1/pages/about)
export default async function Story({ body }: { body: string }) {
  const font = headingFont(await getLocale());

  return (
    <section className="mx-auto max-w-4xl px-6 py-14">
      <div className="rounded-2xl border border-[rgba(27,107,74,0.12)] bg-white px-5 py-8 shadow-sm sm:px-8">
        <MarkdownContent body={body} font={font} />
      </div>
    </section>
  );
}
