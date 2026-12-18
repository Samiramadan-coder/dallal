import { cn } from "@/lib/utils";

export const sectionCard =
  "rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white";

// Small gold label above a group ("RETURNS", "BRANDS CARRIED")
export const eyebrow =
  "text-[11px] font-bold uppercase tracking-widest text-[#8B6914]";

// One white card of the store page, with a title and an optional note on the
// opposite side ("2 listings", "Updated 12:45")
export default function Section({
  id,
  title,
  aside,
  font,
  className,
  children,
}: {
  id: string;
  title: React.ReactNode;
  aside?: React.ReactNode;
  // headingFont(locale)
  font: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn(sectionCard, "p-5 sm:p-6", className)}
    >
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2
          id={id}
          className={cn(font, "text-2xl font-bold text-foreground")}
        >
          {title}
        </h2>
        {aside && (
          <span className="shrink-0 text-xs text-muted-foreground">{aside}</span>
        )}
      </div>
      {children}
    </section>
  );
}
