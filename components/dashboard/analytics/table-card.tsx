// A titled card holding a table that scrolls sideways on small screens.
// `empty` replaces the table when there are no rows
export const headCell = "whitespace-nowrap px-4 py-3 text-xs font-semibold text-muted-foreground text-end";
export const cell = "whitespace-nowrap px-4 py-3.5 text-sm tabular-nums text-end";

export function TableCard({
  title,
  description,
  empty,
  children,
}: {
  title: string;
  description?: string;
  empty: string | null;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#efe8db] bg-white">
      <div className="px-5 pb-3 pt-5 md:px-6">
        <h3 className="text-lg font-bold text-foreground ltr:font-playfair">{title}</h3>
        {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
      </div>
      {empty ? (
        <p className="border-t border-[#f1ebdf] px-6 py-10 text-center text-sm text-muted-foreground">{empty}</p>
      ) : (
        <div className="overflow-x-auto border-t border-[#f1ebdf]">
          <table className="w-full">{children}</table>
        </div>
      )}
    </section>
  );
}
