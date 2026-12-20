function Bone({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded bg-light-surface-container-high ${className ?? ""}`}
    />
  );
}

export default function DashboardSkeleton() {
  return (
    <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto flex flex-col gap-6">

      {/* Page header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Bone className="h-5 w-28 rounded-full" />
          <Bone className="h-4 w-32" />
        </div>
        <Bone className="h-8 w-64" />
        <Bone className="h-4 w-80" />
      </div>

      {/* KPI cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-2"
          >
            <div className="flex items-center justify-between">
              <Bone className="h-3 w-20" />
              <Bone className="h-5 w-5" />
            </div>
            <Bone className="h-7 w-14" />
          </div>
        ))}
      </section>

      {/* Tables */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <Bone className="h-5 w-36" />
              <Bone className="h-4 w-14" />
            </div>
            <div className="flex flex-col gap-3">
              {Array.from({ length: 5 }).map((__, row) => (
                <Bone key={row} className="h-10 w-full" />
              ))}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
