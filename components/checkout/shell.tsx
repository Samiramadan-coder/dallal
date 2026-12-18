import { cn } from "@/lib/utils";

// The frame of the checkout pages: a title (with the store's name above it)
// over the content. `wide` fits two columns
export default function Shell({
  title,
  eyebrow,
  note,
  wide = false,
  children,
}: {
  title: string;
  eyebrow?: string;
  // Under the title
  note?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-card-foreground text-foreground">
      <div
        className={cn(
          "mx-auto mt-30 flex flex-col gap-5 px-4 py-10 sm:px-6 md:py-14",
          wide ? "max-w-4xl" : "max-w-xl",
        )}
      >
        <div>
          {eyebrow && (
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              {eyebrow}
            </p>
          )}
          <h1 className="mt-1 text-2xl font-bold text-foreground">{title}</h1>
          {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
