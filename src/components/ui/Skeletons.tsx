export function DishCardSkeleton() {
  return (
    <div
      className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 flex flex-col gap-3.5"
      aria-hidden="true"
    >
      <div className="hb-skeleton w-full aspect-[4/3] rounded-[var(--radius-inner)]" />
      <div className="flex items-center justify-between gap-2">
        <div className="hb-skeleton h-5 w-16 rounded-full" />
        <div className="hb-skeleton h-5 w-14 rounded-full" />
      </div>
      <div className="hb-skeleton h-6 w-4/5" />
      <div className="hb-skeleton h-4 w-full" />
      <div className="flex items-center justify-between pt-2">
        <div className="hb-skeleton h-6 w-20" />
        <div className="hb-skeleton h-10 w-24 rounded-[var(--radius-control)]" />
      </div>
    </div>
  );
}

export function ChefCardSkeleton() {
  return (
    <div
      className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 flex flex-col gap-4"
      aria-hidden="true"
    >
      <div className="flex items-center gap-4">
        <div className="hb-skeleton w-16 h-16 rounded-full shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="hb-skeleton h-5 w-2/3" />
          <div className="hb-skeleton h-4 w-1/2" />
        </div>
      </div>
      <div className="hb-skeleton h-12 w-full" />
      <div className="hb-skeleton h-10 w-full rounded-[var(--radius-control)]" />
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 py-8" aria-hidden="true">
      <div className="hb-skeleton aspect-square w-full rounded-[var(--radius-outer)]" />
      <div className="space-y-4">
        <div className="hb-skeleton h-6 w-32 rounded-full" />
        <div className="hb-skeleton h-10 w-4/5" />
        <div className="hb-skeleton h-20 w-full" />
        <div className="hb-skeleton h-14 w-full rounded-[var(--radius-control)]" />
      </div>
    </div>
  );
}
