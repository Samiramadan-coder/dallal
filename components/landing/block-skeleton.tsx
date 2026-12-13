import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// A home block while its data is on the way: a heading over its cards
export type BlockSkeletonVariant = "cards" | "tiles" | "banner";

const layouts: Record<BlockSkeletonVariant, { count: number; grid: string; item: string }> = {
  // Listing and store cards
  cards: { count: 4, grid: "sm:grid-cols-2 lg:grid-cols-4", item: "h-80" },
  // Category photos
  tiles: { count: 5, grid: "grid-cols-2 md:grid-cols-3 lg:grid-cols-5", item: "aspect-4/5" },
  // The sell-gold steps
  banner: { count: 3, grid: "md:grid-cols-3", item: "h-44" },
};

export default function BlockSkeleton({ variant }: { variant: BlockSkeletonVariant }) {
  const { count, grid, item } = layouts[variant];

  return (
    <div aria-hidden className="bg-background py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-6">
        <Skeleton className="mb-3 h-9 w-64 max-w-full" />
        <Skeleton className="mb-8 h-5 w-96 max-w-full" />
        <div className={cn("grid gap-4", grid)}>
          {Array.from({ length: count }, (_, i) => (
            <Skeleton key={i} className={cn("rounded-2xl", item)} />
          ))}
        </div>
      </div>
    </div>
  );
}
