function Block({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded bg-light-surface-container-high ${className ?? ""}`}
    />
  );
}

export default function ProfileSkeleton() {
  return (
    <main className="flex-1 p-6 lg:p-8 max-w-[760px] w-full mx-auto flex flex-col gap-6">
      {/* Page header */}
      <div className="flex flex-col gap-2">
        <Block className="h-8 w-40" />
        <Block className="h-4 w-72" />
      </div>

      {/* Account information */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <Block className="h-5 w-44" />
        <Block className="h-4 w-80" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Block className="h-11 w-full" />
          <Block className="h-11 w-full" />
        </div>
        <Block className="h-10 w-28 self-end" />
      </div>

      {/* Password */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <Block className="h-5 w-40" />
        <Block className="h-4 w-72" />
        <Block className="h-11 w-full" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Block className="h-11 w-full" />
          <Block className="h-11 w-full" />
        </div>
        <Block className="h-10 w-40 self-end" />
      </div>
    </main>
  );
}
