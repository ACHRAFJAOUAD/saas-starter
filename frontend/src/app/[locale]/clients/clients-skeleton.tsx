function Block({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded bg-light-surface-container-high ${className ?? ""}`}
    />
  );
}

export default function ClientsSkeleton() {
  return (
    <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
      {/* Page header */}
      <div className="flex flex-col gap-2">
        <Block className="h-8 w-40" />
        <Block className="h-4 w-80" />
      </div>

      {/* New client form */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <Block className="h-5 w-32" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Block className="h-11 w-full" />
          <Block className="h-11 w-full" />
          <Block className="h-11 w-full" />
        </div>
        <Block className="h-10 w-36" />
      </div>

      {/* All clients */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <Block className="h-5 w-36" />
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, row) => (
            <Block key={row} className="h-10 w-full" />
          ))}
        </div>
      </div>
    </main>
  );
}
