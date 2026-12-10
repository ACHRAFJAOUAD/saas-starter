function Block({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-slate-200 ${className ?? ""}`}
    />
  );
}

export default function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <Block className="h-4 w-32" />
        <Block className="mt-3 h-7 w-64" />
        <Block className="mt-3 h-4 w-80" />
      </section>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <Block className="h-4 w-24" />
              <Block className="h-9 w-9" />
            </div>
            <Block className="mt-4 h-8 w-16" />
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <Block className="h-5 w-32" />
        <div className="mt-4 flex gap-3">
          <Block className="h-10 w-36" />
          <Block className="h-10 w-32" />
          <Block className="h-10 w-36" />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <Block className="h-5 w-40" />
            <div className="mt-5 space-y-3">
              {Array.from({ length: 4 }).map((__, row) => (
                <Block key={row} className="h-10 w-full" />
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
