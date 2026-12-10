const bar = "rounded bg-[#F0EBE0]";

// Same layout as the listing page (gallery, then title, price and seller),
// so nothing jumps when it loads
export default function Loading() {
  return (
    <div className="min-h-screen bg-card-foreground text-foreground">
      <div aria-busy="true" className="mx-auto mt-30 max-w-7xl animate-pulse px-4 py-6 sm:px-6 md:py-8">
        <div className={`h-3 w-64 ${bar}`} />
        <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="aspect-4/3 rounded-2xl bg-[#F0EBE0]" />
          <div className="flex flex-col gap-5">
            <div className="space-y-3">
              <div className={`h-3 w-24 ${bar}`} />
              <div className={`h-9 w-4/5 ${bar}`} />
            </div>
            <div className="h-36 rounded-2xl bg-[#F0EBE0]" />
            <div className="h-44 rounded-2xl bg-[#F0EBE0]" />
          </div>
        </div>
      </div>
    </div>
  );
}
