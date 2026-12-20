function Block({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded bg-light-surface-container-high ${className ?? ""}`}
    />
  );
}

export default function BookingsSkeleton() {
  return (
    <div className="space-y-8">
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6">
        <Block className="h-7 w-40" />
        <Block className="mt-3 h-4 w-80" />
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6">
        <Block className="h-5 w-32" />
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Block className="h-11 w-full" />
          <Block className="h-11 w-full" />
          <Block className="h-11 w-full" />
          <Block className="h-11 w-full" />
        </div>
        <Block className="mt-4 h-16 w-full" />
        <Block className="mt-4 h-10 w-36" />
      </section>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6">
        <Block className="h-5 w-36" />
        <div className="mt-5 space-y-3">
          {Array.from({ length: 5 }).map((_, row) => (
            <Block key={row} className="h-10 w-full" />
          ))}
        </div>
      </section>
    </div>
  );
}