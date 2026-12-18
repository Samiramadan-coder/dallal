import { cn } from "@/lib/utils";
import { getLocale } from "next-intl/server";
import { headingFont } from "@/constants/marketplace";

// The About page's title, as the admin wrote it
export default async function Hero({ title }: { title: string }) {
  const font = headingFont(await getLocale());

  return (
    <section className="mt-30 bg-card pb-16 pt-14 md:pt-20">
      <div className="mx-auto max-w-4xl px-6">
        <h1
          className={cn(
            font,
            "text-balance text-4xl font-bold leading-tight text-card-foreground md:text-5xl",
          )}
        >
          {title}
        </h1>
      </div>
    </section>
  );
}
