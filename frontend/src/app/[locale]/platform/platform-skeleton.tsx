function Block({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded bg-light-surface-container-high ${className ?? ""}`}
    />
  );
}

export default function PlatformSkeleton() {
  return (
    <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
      {/* Page header */}
      <div className="flex flex-col gap-2">
        <Block className="h-4 w-32" />
        <Block className="h-8 w-64" />
        <Block className="h-4 w-80" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 7 }).map((_, index) => (
          <div
            key={index}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-3"
          >
            <Block className="h-4 w-24" />
            <Block className="h-8 w-16" />
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Block className="h-20 w-full" />
        <Block className="h-20 w-full" />
      </div>

      {/* Recent workspaces */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <Block className="h-5 w-40" />
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, row) => (
            <Block key={row} className="h-10 w-full" />
          ))}
        </div>
      </div>
    </main>
  );
}
