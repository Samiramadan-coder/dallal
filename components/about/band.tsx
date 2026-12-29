import { headingFont } from "@/constants/marketplace";
import { cn } from "@/lib/utils";

// One full-width strip of the About page, with its heading. The strips
// alternate between cream and white
export default function Band({
  id,
  title,
  white,
  locale,
  children,
}: {
  id?: string;
  title: string;
  white: boolean;
  locale: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={cn("scroll-mt-40 py-14", white ? "bg-white" : "bg-[#f9f6ef]")}>
      <div className="mx-auto max-w-4xl px-6">
        <h2 className={cn(headingFont(locale), "mb-6 text-2xl font-bold text-foreground md:text-3xl")}>
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}
