import type { ReactNode } from 'react';
import { NOT_AVAILABLE_LABEL, NOT_SUPPORTED_LABEL } from '../../utils/formatters';

export interface SpecRow {
  label: string;
  value: string;
  mono?: boolean;
}

interface SpecSectionProps {
  index?: string;
  title: string;
  meta?: string;
  rows: SpecRow[];
  footer?: ReactNode;
}

export function SpecSection({ index, title, meta, rows, footer }: SpecSectionProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#12151E]">
      <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-white/10 dark:bg-[#161923]">
        <h2 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
          {index && (
            <span className="mr-2 font-mono text-xs font-medium text-orange-600 dark:text-orange-400">
              {index}
            </span>
          )}
          {title}
        </h2>
        {meta && (
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {meta}
          </span>
        )}
      </div>

      <dl className="divide-y divide-slate-100 dark:divide-white/5">
        {rows.map((row) => {
          const isMissing = row.value === NOT_AVAILABLE_LABEL || row.value === NOT_SUPPORTED_LABEL;

          return (
            <div
              key={row.label}
              className="grid grid-cols-1 gap-1 px-5 py-3 sm:grid-cols-12 sm:items-center sm:gap-4"
            >
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 sm:col-span-5">
                {row.label}
              </dt>
              <dd
                className={`text-sm sm:col-span-7 sm:text-right tabular-nums ${
                  row.mono ? 'font-mono text-[13px]' : ''
                } ${
                  isMissing
                    ? 'font-normal text-slate-400 dark:text-slate-500'
                    : 'font-medium text-slate-900 dark:text-slate-100'
                }`}
              >
                {row.value}
              </dd>
            </div>
          );
        })}
      </dl>

      {footer && (
        <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 dark:border-white/10 dark:bg-white/[0.02]">
          {footer}
        </div>
      )}
    </section>
  );
}
