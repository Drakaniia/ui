import { cn } from "@/lib/utils";

/**
 * Lightweight placeholder for lazily-loaded card grids. Rendered by
 * LazyRender before the real grid streams in, so it must not import any of
 * the heavy card components.
 */
export function GridSkeleton({
  count = 3,
  aspect = "aspect-[4/5]",
}: {
  count?: number;
  aspect?: string;
}) {
  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-x-8 gap-y-8 lg:mx-0 lg:max-w-none lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          aria-hidden
          className={cn(
            "w-full animate-pulse rounded-xl bg-muted/60",
            aspect,
          )}
        />
      ))}
    </div>
  );
}
