import { useState, type MouseEvent, type WheelEvent } from 'react';
import { RotateCcw } from 'lucide-react';

interface MouseCounters {
  leftClicks: number;
  rightClicks: number;
  middleClicks: number;
  doubleClicks: number;
  scrollUp: number;
  scrollDown: number;
  dragDetected: boolean;
}

const INITIAL_COUNTERS: MouseCounters = {
  leftClicks: 0,
  rightClicks: 0,
  middleClicks: 0,
  doubleClicks: 0,
  scrollUp: 0,
  scrollDown: 0,
  dragDetected: false,
};

interface MouseTesterPanelProps {
  headingLevel?: 'h1' | 'h2';
}

export function MouseTesterPanel({ headingLevel = 'h2' }: MouseTesterPanelProps) {
  const [counters, setCounters] = useState<MouseCounters>(INITIAL_COUNTERS);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOrigin, setDragOrigin] = useState<{ x: number; y: number } | null>(null);
  const [lastEvent, setLastEvent] = useState('None');

  const handleMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (event.button === 0) {
      setDragOrigin({ x: event.clientX, y: event.clientY });
      setIsDragging(true);
      setCounters((prev) => ({ ...prev, leftClicks: prev.leftClicks + 1 }));
      setLastEvent('Left click');
    } else if (event.button === 1) {
      setCounters((prev) => ({ ...prev, middleClicks: prev.middleClicks + 1 }));
      setLastEvent('Middle click');
    } else if (event.button === 2) {
      setCounters((prev) => ({ ...prev, rightClicks: prev.rightClicks + 1 }));
      setLastEvent('Right click');
    }
  };

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !dragOrigin) {
      return;
    }
    const distance = Math.hypot(event.clientX - dragOrigin.x, event.clientY - dragOrigin.y);
    if (distance >= 24) {
      setCounters((prev) => (prev.dragDetected ? prev : { ...prev, dragDetected: true }));
      setLastEvent('Click and drag');
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragOrigin(null);
  };

  const handleDoubleClick = (event: MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    setCounters((prev) => ({ ...prev, doubleClicks: prev.doubleClicks + 1 }));
    setLastEvent('Double click');
  };

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (event.deltaY < 0) {
      setCounters((prev) => ({ ...prev, scrollUp: prev.scrollUp + 1 }));
      setLastEvent('Scroll up');
    } else if (event.deltaY > 0) {
      setCounters((prev) => ({ ...prev, scrollDown: prev.scrollDown + 1 }));
      setLastEvent('Scroll down');
    }
  };

  const handleReset = () => {
    setCounters(INITIAL_COUNTERS);
    setIsDragging(false);
    setDragOrigin(null);
    setLastEvent('None');
  };

  const checks = [
    { label: 'Left click', value: `${counters.leftClicks}`, passed: counters.leftClicks > 0 },
    { label: 'Right click', value: `${counters.rightClicks}`, passed: counters.rightClicks > 0 },
    { label: 'Middle click', value: `${counters.middleClicks}`, passed: counters.middleClicks > 0 },
    { label: 'Double click', value: `${counters.doubleClicks}`, passed: counters.doubleClicks > 0 },
    { label: 'Scroll up', value: `${counters.scrollUp}`, passed: counters.scrollUp > 0 },
    { label: 'Scroll down', value: `${counters.scrollDown}`, passed: counters.scrollDown > 0 },
    { label: 'Click & drag', value: counters.dragDetected ? 'Detected' : 'Not tested', passed: counters.dragDetected },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const HeadingTag = headingLevel;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <HeadingTag
            className={
              headingLevel === 'h1'
                ? 'font-heading text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl'
                : 'font-heading text-xl font-bold tracking-tight text-slate-900 dark:text-white'
            }
          >
            Trackpad & Mouse Test
          </HeadingTag>
          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Click, right-click, double-click, scroll, and drag inside the test pad below to confirm your laptop trackpad or mouse registers every input accurately.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
        >
          <RotateCcw className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div
            role="application"
            aria-label="Trackpad and mouse testing area"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onDoubleClick={handleDoubleClick}
            onWheel={handleWheel}
            onContextMenu={(event) => event.preventDefault()}
            className={`flex h-64 w-full select-none flex-col items-center justify-center rounded-xl border px-6 text-center transition-colors sm:h-full sm:min-h-[300px] ${
              isDragging
                ? 'border-orange-500 bg-orange-500/10 text-orange-950 dark:bg-orange-500/15 dark:text-orange-100'
                : 'border-slate-300 bg-white text-slate-700 hover:border-orange-400 dark:border-white/15 dark:bg-[#12151E] dark:text-slate-300 dark:hover:border-orange-500/50'
            }`}
          >
            <p className="text-base font-semibold text-slate-900 dark:text-white">Test pad</p>
            <p className="mt-1.5 max-w-sm text-sm text-slate-600 dark:text-slate-400">
              Use left, right, middle, and double clicks, two-finger scroll, or hold left click and drag across this area.
            </p>
            <p className="mt-5 font-mono text-xs text-slate-500 dark:text-slate-400">
              Last event: <span className="font-medium text-orange-600 dark:text-orange-400">{lastEvent}</span>
            </p>
          </div>
        </div>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#12151E] lg:col-span-5">
          <div className="flex items-baseline justify-between border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-white/10 dark:bg-[#161923]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Input checks</h3>
            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {passedCount} / {checks.length} tested
            </span>
          </div>

          <dl className="divide-y divide-slate-100 dark:divide-white/5">
            {checks.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-4 px-5 py-3">
                <dt className="text-sm text-slate-700 dark:text-slate-300">{item.label}</dt>
                <dd
                  className={`font-mono text-sm tabular-nums ${
                    item.passed
                      ? 'font-semibold text-orange-600 dark:text-orange-400'
                      : 'text-slate-400 dark:text-slate-600'
                  }`}
                >
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
