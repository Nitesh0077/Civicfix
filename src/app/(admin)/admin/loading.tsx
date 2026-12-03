export default function AdminLoading() {
  return (
    <div className="w-full space-y-6 animate-fade-in" aria-busy="true" aria-label="Loading admin dashboard">
      {/* Top Header Skeleton */}
      <div className="p-6 rounded-2xl bg-surface border border-line shadow-2xs space-y-3">
        <div className="skeleton h-6 w-44 rounded-lg" />
        <div className="skeleton h-4 w-80 rounded-md" />
      </div>

      {/* 4 Stat Card Skeletons */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="flex items-center gap-3.5 p-4 sm:p-5 rounded-2xl bg-surface border border-line shadow-2xs"
          >
            <div className="skeleton w-10 h-10 rounded-xl shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-6 w-14 rounded-md" />
              <div className="skeleton h-3 w-28 rounded-sm" />
            </div>
          </div>
        ))}
      </div>

      {/* 5 List Row Skeletons */}
      <div className="rounded-2xl bg-surface border border-line shadow-2xs p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <div className="skeleton h-5 w-40 rounded-md" />
          <div className="skeleton h-4 w-24 rounded-md" />
        </div>

        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between p-3.5 rounded-xl border border-line/60 bg-surface-muted/50 gap-4"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="skeleton w-8 h-8 rounded-lg shrink-0" />
                <div className="flex-1 space-y-1.5 min-w-0">
                  <div className="skeleton h-4 w-2/3 max-w-sm rounded-md" />
                  <div className="skeleton h-3 w-1/3 max-w-xs rounded-sm" />
                </div>
              </div>
              <div className="skeleton h-6 w-24 rounded-full shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

