import { cn } from '@/lib/cn';

export function Spinner({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center justify-center py-20', className)}>
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-muted rounded-lg w-48" />
      <div className="h-4 bg-muted rounded w-72" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 bg-muted rounded-xl" />
        ))}
      </div>
      <div className="h-64 bg-muted rounded-xl" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="table-wrap animate-pulse">
      <div className="table-header">
        <div className="flex gap-8 px-4 py-3.5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-3 bg-muted rounded w-20" />
          ))}
        </div>
      </div>
      <div className="divide-y divide-border">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex gap-8 px-4 py-4">
            {[1, 2, 3, 4, 5].map((j) => (
              <div key={j} className="h-4 bg-muted rounded w-24" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
