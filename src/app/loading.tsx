export default function Loading() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-5 py-6 sm:px-8 lg:px-10">
      <div className="enter-fade rounded-4xl border border-border bg-panel px-6 py-8 shadow-[0_20px_60px_rgba(52,43,28,0.08)]">
        <div className="flex items-center gap-4">
          <div className="loading-orbit" aria-hidden />
          <p className="text-sm font-medium text-muted">Loading Inventra dashboard...</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
        <div className="animate-pulse rounded-4xl border border-border bg-panel px-6 py-7">
          <div className="h-4 w-36 rounded bg-border/70" />
          <div className="mt-4 h-8 w-64 rounded bg-border/70" />
          <div className="mt-4 h-3 w-full rounded bg-border/50" />
          <div className="mt-2 h-3 w-5/6 rounded bg-border/50" />
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="h-28 rounded-3xl bg-border/45" />
            <div className="h-28 rounded-3xl bg-border/45" />
            <div className="h-28 rounded-3xl bg-border/45" />
            <div className="h-28 rounded-3xl bg-border/45" />
          </div>
        </div>

        <div className="animate-pulse rounded-4xl border border-border bg-panel px-6 py-7">
          <div className="h-4 w-28 rounded bg-border/70" />
          <div className="mt-4 h-7 w-56 rounded bg-border/70" />
          <div className="mt-6 space-y-3">
            <div className="h-20 rounded-2xl bg-border/45" />
            <div className="h-20 rounded-2xl bg-border/45" />
            <div className="h-20 rounded-2xl bg-border/45" />
          </div>
        </div>
      </div>
    </div>
  );
}
