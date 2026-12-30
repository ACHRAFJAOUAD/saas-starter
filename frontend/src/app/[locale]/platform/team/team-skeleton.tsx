function Block({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded bg-light-surface-container-high ${className ?? ""}`}
    />
  );
}

export default function PlatformTeamSkeleton() {
  return (
    <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
      {/* Page header */}
      <div className="flex flex-col gap-2">
        <Block className="h-8 w-48" />
        <Block className="h-4 w-80" />
      </div>

      {/* All members */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <Block className="h-5 w-36" />
          <Block className="h-9 w-40" />
        </div>
        <Block className="h-10 w-full max-w-xs" />
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, row) => (
            <Block key={row} className="h-10 w-full" />
          ))}
        </div>
      </div>
    </main>
  );
}
