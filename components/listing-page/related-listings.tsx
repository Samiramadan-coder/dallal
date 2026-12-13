import { getLocale } from "next-intl/server";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";

// A titled grid of other listings, one child per card
export default async function RelatedListings({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode[];
}) {
  if (!children.length) return null;
  const locale = await getLocale();

  return (
    <section aria-labelledby={id}>
      <h2 id={id} className={cn(headingFont(locale), "mb-4 text-xl font-bold")}>
        {title}
      </h2>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {children.map((child, i) => (
          <li key={i} className="flex [&>article]:flex-1">
            {child}
          </li>
        ))}
      </ul>
    </section>
  );
}
