import type { ReactNode } from 'react';

interface SemiArcGaugeProps {
  percentage: number | null;
  displayText: string;
  subText: string;
  tone?: 'orange' | 'green';
}

export function SemiArcGauge({
  percentage,
  displayText,
  subText,
  tone = 'orange',
}: SemiArcGaugeProps) {
  const clamped = percentage !== null && Number.isFinite(percentage)
    ? Math.max(0, Math.min(100, percentage))
    : 0;

  const radius = 44;
  const arcLength = Math.PI * radius;
  const dashOffset = arcLength * (1 - clamped / 100);
  const strokeColor =
    percentage === null
      ? 'stroke-slate-300 dark:stroke-white/10'
      : tone === 'green'
        ? 'stroke-emerald-500'
        : 'stroke-orange-500';

  return (
    <div className="relative mx-auto flex h-[86px] w-[132px] flex-col items-center justify-end">
      <svg
        viewBox="0 0 112 64"
        className="h-[74px] w-[128px] overflow-visible"
        aria-hidden="true"
      >
        <path
          d="M 12 56 A 44 44 0 0 1 100 56"
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          className="stroke-slate-200 dark:stroke-white/10"
        />
        {percentage !== null && clamped > 0 && (
          <path
            d="M 12 56 A 44 44 0 0 1 100 56"
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={arcLength}
            strokeDashoffset={dashOffset}
            className={`${strokeColor} transition-all duration-300`}
          />
        )}
      </svg>

      <div className="absolute inset-x-0 bottom-1 flex flex-col items-center text-center">
        <span className="font-mono text-lg font-semibold leading-tight text-slate-900 dark:text-white tabular-nums">
          {displayText}
        </span>
        <span className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{subText}</span>
      </div>
    </div>
  );
}

interface RingGaugeProps {
  percentage: number | null;
  size?: number;
  strokeWidth?: number;
  tone?: 'orange' | 'green';
  children?: ReactNode;
}

export function RingGauge({
  percentage,
  size = 112,
  strokeWidth = 9,
  tone = 'green',
  children,
}: RingGaugeProps) {
  const clamped = percentage !== null && Number.isFinite(percentage)
    ? Math.max(0, Math.min(100, percentage))
    : 0;

  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);
  const strokeColor =
    percentage === null
      ? 'stroke-slate-300 dark:stroke-white/10'
      : tone === 'green'
        ? 'stroke-emerald-500'
        : 'stroke-orange-500';

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-slate-200 dark:stroke-white/10"
        />
        {percentage !== null && clamped > 0 && (
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${center} ${center})`}
            className={`${strokeColor} transition-all duration-300`}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {children}
      </div>
    </div>
  );
}
