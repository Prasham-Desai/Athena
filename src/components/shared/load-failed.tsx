import { RefreshCw } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

/** Says that something could not load, with a way to try again. */
export function LoadFailed({ children, onRetry, className }: { children: React.ReactNode; onRetry: () => void; className?: string }) {
  return (
    <div role="alert" className={cn('well flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm text-ink-soft', className)}>
      <p className="min-w-0">{children}</p>
      <button type="button" onClick={onRetry} className="btn btn-outline btn-sm shrink-0">
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}
