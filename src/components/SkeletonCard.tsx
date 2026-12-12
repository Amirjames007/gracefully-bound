export function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4 animate-pulse"
    >
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-full bg-stone-200 shrink-0" />
        <div className="flex-1 space-y-2 pt-1">
          <div className="h-5 w-32 bg-stone-200 rounded" />
          <div className="h-3.5 w-44 bg-stone-100 rounded" />
          <div className="h-3 w-36 bg-stone-100 rounded" />
        </div>
      </div>
      <div className="space-y-2 pt-3 border-t border-stone-100">
        <div className="h-4 w-full bg-stone-100 rounded" />
        <div className="h-4 w-5/6 bg-stone-100 rounded" />
      </div>
      <div className="space-y-2 pt-3 border-t border-stone-100">
        <div className="h-3.5 w-full bg-stone-100 rounded" />
        <div className="h-3.5 w-4/5 bg-stone-100 rounded" />
      </div>
      <div className="flex gap-2.5 pt-2">
        <div className="h-11 flex-1 bg-stone-200 rounded-full" />
        <div className="h-11 w-20 bg-stone-100 rounded-full" />
      </div>
    </div>
  );
}
