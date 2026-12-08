/** Shimmering placeholder block. Size and shape come from className. */
export function Bone({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`skeleton ${className.includes("rounded") ? "" : "rounded-lg"} ${className}`} />;
}

/** Placeholder shaped like an exercise card: title, hint, three set rows. */
export function ExerciseCardSkeleton() {
  return (
    <div aria-hidden className="rounded-3xl border border-border p-4">
      <Bone className="h-5 w-40" />
      <Bone className="mt-2 h-3.5 w-28" />
      <Bone className="mt-3 h-8 w-full rounded-xl" />
      <div className="mt-3 space-y-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-2">
            <Bone className="size-7 rounded-full" />
            <Bone className="h-9 flex-1 rounded-xl" />
            <Bone className="h-9 flex-1 rounded-xl" />
            <Bone className="size-9 rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Placeholder rows for lists (friends board, exercise list). */
export function RowsSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-hidden className="space-y-2">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-2xl border border-border p-3">
          <Bone className="size-10 rounded-full" />
          <div className="flex-1">
            <Bone className="h-4 w-32" />
            <Bone className="mt-1.5 h-3 w-20" />
          </div>
          <Bone className="h-6 w-12 rounded-full" />
        </div>
      ))}
    </div>
  );
}
