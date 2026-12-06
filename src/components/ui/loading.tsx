import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('skeleton', className)} />;
}

/** Placeholder rows in the shape of a list inside a card. */
function Rows({ rows, className }: { rows: number; className?: string }) {
  return (
    <div className={cn('ledger', className)}>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4 py-4">
          <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
          <Skeleton className="hidden h-8 w-20 rounded-full sm:block" />
        </div>
      ))}
    </div>
  );
}

/** Same shape as StatCard: badge over figure on phones, side by side from `sm`. */
function StatRow({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="card flex min-w-0 flex-col items-start gap-3 overflow-hidden p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
          <Skeleton className="h-12 w-12 shrink-0 rounded-full" />
          <div className="w-full min-w-0 flex-1 space-y-2">
            <Skeleton className="h-6 w-16" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageLoader({
  label = 'Loading page',
  variant = 'dashboard',
  className,
}: {
  label?: string;
  variant?: 'dashboard' | 'cards' | 'settings' | 'analytics' | 'detail';
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
      className={cn('w-full space-y-6', className)}
    >
      <span className="sr-only">{label}</span>

      {/* Page title */}
      <div aria-hidden="true" className="space-y-4 pb-2">
        <p className="eyebrow flex items-center gap-2 text-gold-ink">
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-line-strong border-t-rose" />
          {label}
        </p>
        <Skeleton className="h-11 w-72 max-w-full sm:h-14" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      {variant === 'settings' ? (
        <div className="max-w-3xl space-y-5">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="card space-y-4 p-6">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-20 w-full" />
            </div>
          ))}
        </div>
      ) : variant === 'analytics' ? (
        <>
          <StatRow count={4} />
          <div className="card p-6"><Skeleton className="h-64 w-full" /></div>
          <div className="card p-6"><Skeleton className="h-48 w-full" /></div>
        </>
      ) : variant === 'cards' ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="card space-y-4 p-6">
              <div className="flex items-center gap-4">
                <Skeleton className="h-12 w-12 shrink-0 rounded-2xl" />
                <div className="flex-1 space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></div>
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
          ))}
        </div>
      ) : variant === 'detail' ? (
        <>
          <StatRow count={4} />
          <div className="card p-6"><Rows rows={5} /></div>
        </>
      ) : (
        <>
          <StatRow count={4} />
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="card p-6 lg:col-span-7"><Rows rows={4} /></div>
            <div className="card space-y-4 p-6 lg:col-span-5">
              <Skeleton className="h-16 w-48" />
              <Skeleton className="h-2 w-full rounded-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function SectionLoader({
  rows = 3,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">Loading content</span>
      <Rows rows={rows} />
    </div>
  );
}

export function CardGridLoader({
  cards = 6,
  className,
}: {
  cards?: number;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      className={cn('grid gap-5 sm:grid-cols-2 lg:grid-cols-3', className)}
    >
      <span className="sr-only">Loading cards</span>
      {Array.from({ length: cards }, (_, index) => (
        <div key={index} className="card space-y-3 p-5">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}
