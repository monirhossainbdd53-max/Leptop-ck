import { AlertCircle, Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

export function ReportSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading diagnostic report">
      {[0, 1, 2].map((sectionIdx) => (
        <div
          key={sectionIdx}
          className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#12151E]"
        >
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-white/10 dark:bg-[#161923]">
            <div className="h-4 w-32 rounded bg-slate-200 dark:bg-white/10" />
          </div>
          <div className="divide-y divide-slate-100 dark:divide-white/5">
            {[0, 1, 2, 3].map((rowIdx) => (
              <div key={rowIdx} className="flex items-center justify-between gap-4 px-5 py-3">
                <div className="h-3.5 w-36 rounded bg-slate-100 dark:bg-white/5" />
                <div className="h-3.5 w-28 rounded bg-slate-200 dark:bg-white/10" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white px-5 py-5 dark:border-white/10 dark:bg-[#12151E] sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
          <Inbox className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {description}
          </p>
        </div>
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{action}</div>}
    </div>
  );
}

interface ErrorStateProps {
  title: string;
  message: string;
  code?: string;
  actions?: ReactNode;
}

export function ErrorState({ title, message, code, actions }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50/70 px-5 py-4 dark:border-red-500/30 dark:bg-red-500/10"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {message}
            </p>
            {code && (
              <p className="mt-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                Error code: {code}
              </p>
            )}
          </div>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
    </div>
  );
}
