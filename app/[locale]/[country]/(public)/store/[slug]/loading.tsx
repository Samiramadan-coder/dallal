import { cn } from "@/lib/utils";
import { sectionCard } from "@/components/store-profile/section";
import Pulse from "@/components/motion/pulse";

const bar = "rounded bg-[#F0EBE0]";

// Same layout as the store page (header, actions, stats, then sections), so
// nothing jumps when it loads
export default function Loading() {
  return (
    <div className="min-h-screen bg-card-foreground text-foreground">
      <Pulse
        aria-busy="true"
        className="mx-auto mt-30 flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 md:py-8"
      >
        {/* Header: cover, logo, name */}
        <div className={cn(sectionCard, "overflow-hidden")}>
          <div className="h-40 bg-[#F2EEE6] sm:h-52" />
          <div className="flex flex-col gap-3 px-5 pb-5 sm:flex-row sm:items-end sm:gap-5 sm:px-6">
            <div className="relative -mt-12 size-24 shrink-0 rounded-full border-4 border-white bg-[#E9F3EC]" />
            <div className="flex-1 space-y-2 pt-2">
              <div className={`h-7 w-56 ${bar}`} />
              <div className={`h-4 w-40 ${bar}`} />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className={cn(sectionCard, "flex gap-2 p-3.5")}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-11 flex-1 rounded-xl bg-[#F0EBE0]" />
          ))}
        </div>

        {/* Stats */}
        <div className={cn(sectionCard, "grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-5")}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="space-y-2 rounded-xl bg-[#F8F4EA] p-3">
              <div className={`h-3 w-2/3 ${bar}`} />
              <div className={`h-6 w-1/3 ${bar}`} />
            </div>
          ))}
        </div>

        {/* Gold rates */}
        <div className={cn(sectionCard, "space-y-4 p-5 sm:p-6")}>
          <div className={`h-6 w-44 ${bar}`} />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-20 rounded-xl bg-[#F8F4EA]" />
            ))}
          </div>
        </div>

        {/* Products */}
        <div className={cn(sectionCard, "space-y-4 p-5 sm:p-6")}>
          <div className={`h-6 w-36 ${bar}`} />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-[#E8E1D0]">
                <div className="aspect-4/3 bg-[#F0EBE0]" />
                <div className="space-y-3 p-4">
                  <div className={`h-4 w-4/5 ${bar}`} />
                  <div className={`h-5 w-1/3 ${bar}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Pulse>
    </div>
  );
}
