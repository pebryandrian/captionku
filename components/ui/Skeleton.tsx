// Placeholder loading dengan animasi shimmer.
export function ResultSkeleton() {
  return (
    <div className="card animate-pulse p-5" aria-hidden="true">
      <div className="mb-4 h-4 w-24 rounded bg-stone-200 dark:bg-stone-800" />
      <div className="space-y-2.5">
        <div className="h-3.5 w-full rounded bg-stone-200 dark:bg-stone-800" />
        <div className="h-3.5 w-11/12 rounded bg-stone-200 dark:bg-stone-800" />
        <div className="h-3.5 w-4/5 rounded bg-stone-200 dark:bg-stone-800" />
        <div className="h-3.5 w-2/3 rounded bg-stone-200 dark:bg-stone-800" />
      </div>
      <div className="mt-4 flex gap-2">
        <div className="h-5 w-16 rounded-full bg-stone-200 dark:bg-stone-800" />
        <div className="h-5 w-20 rounded-full bg-stone-200 dark:bg-stone-800" />
      </div>
    </div>
  );
}
