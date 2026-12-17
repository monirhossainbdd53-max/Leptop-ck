import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';

interface TestColor {
  name: string;
  hex: string;
  purpose: string;
}

const TEST_COLORS: TestColor[] = [
  {
    name: 'White',
    hex: '#FFFFFF',
    purpose: 'Spot dark dead pixels, dust marks, pressure spots, or tinting.',
  },
  {
    name: 'Black',
    hex: '#000000',
    purpose: 'Spot bright stuck pixels, backlight bleed, and IPS glow around edges.',
  },
  {
    name: 'Red',
    hex: '#DC2626',
    purpose: 'Check red sub-pixels for missing or discolored points.',
  },
  {
    name: 'Green',
    hex: '#16A34A',
    purpose: 'Check green sub-pixels across the full panel.',
  },
  {
    name: 'Blue',
    hex: '#2563EB',
    purpose: 'Check blue sub-pixels and uneven blue tinting.',
  },
  {
    name: 'Gray',
    hex: '#808080',
    purpose: 'Spot screen burn-in, banding, and uneven brightness uniformity.',
  },
];

interface DisplayTesterPanelProps {
  headingLevel?: 'h1' | 'h2';
}

export function DisplayTesterPanel({ headingLevel = 'h2' }: DisplayTesterPanelProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFullscreenMode, setIsFullscreenMode] = useState(false);

  const activeColor = TEST_COLORS[activeIndex];

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + TEST_COLORS.length) % TEST_COLORS.length);
  }, []);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % TEST_COLORS.length);
  }, []);

  const exitFullscreen = useCallback(() => {
    setIsFullscreenMode(false);
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
  }, []);

  const enterFullscreen = async (startIndex?: number) => {
    if (typeof startIndex === 'number') {
      setActiveIndex(startIndex);
    }
    setIsFullscreenMode(true);
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Fallback stays in full-viewport fixed overlay inside preview iframes
    }
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreenMode(false);
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!isFullscreenMode) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        exitFullscreen();
      } else if (event.key === 'ArrowRight' || event.key === ' ') {
        event.preventDefault();
        handleNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreenMode, handleNext, handlePrev, exitFullscreen]);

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
            Display & Dead Pixel Test
          </HeadingTag>
          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Inspect the screen with solid full-screen colors. Look closely for dark dots, permanently lit pixels, or uneven glow along the bezel.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void enterFullscreen()}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-orange-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
        >
          <Maximize2 className="h-4 w-4" aria-hidden="true" />
          <span>Start Fullscreen Test</span>
        </button>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#12151E]">
        <button
          type="button"
          onClick={() => void enterFullscreen()}
          style={{ backgroundColor: activeColor.hex }}
          aria-label={`Preview ${activeColor.name} screen. Click to open fullscreen.`}
          className="flex h-56 w-full items-center justify-center border-b border-slate-200 transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-orange-500 dark:border-white/10 sm:h-72"
        >
          <span
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              activeColor.name === 'White'
                ? 'bg-slate-900/10 text-slate-900'
                : 'bg-black/30 text-white'
            }`}
          >
            {activeColor.name} · Click for fullscreen
          </span>
        </button>

        <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {activeColor.name}{' '}
              <span className="font-mono font-normal text-slate-500 dark:text-slate-400">
                ({activeColor.hex})
              </span>
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{activeColor.purpose}</p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous color"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="min-w-[48px] text-center font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
              {activeIndex + 1} / {TEST_COLORS.length}
            </span>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next color"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {TEST_COLORS.map((color, idx) => (
          <button
            key={color.name}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className={`flex items-center gap-3 rounded-xl border bg-white p-3 text-left transition-colors dark:bg-[#12151E] ${
              idx === activeIndex
                ? 'border-orange-500 ring-1 ring-orange-500'
                : 'border-slate-200 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/25'
            }`}
          >
            <span
              className="h-6 w-6 shrink-0 rounded border border-slate-300 dark:border-white/20"
              style={{ backgroundColor: color.hex }}
              aria-hidden="true"
            />
            <span className="text-sm font-medium text-slate-900 dark:text-white">{color.name}</span>
          </button>
        ))}
      </div>

      {isFullscreenMode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen display test"
          style={{ backgroundColor: activeColor.hex }}
          onClick={handleNext}
          className="fixed inset-0 z-50 cursor-pointer select-none"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="fixed bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-md border border-white/20 bg-slate-900/80 px-4 py-2.5 text-xs text-white"
          >
            <span className="whitespace-nowrap font-medium">
              {activeColor.name} ({activeIndex + 1}/{TEST_COLORS.length})
            </span>
            <span className="text-white/40" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={handlePrev}
              className="whitespace-nowrap hover:underline"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="whitespace-nowrap hover:underline"
            >
              Next
            </button>
            <span className="text-white/40" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={exitFullscreen}
              className="inline-flex items-center gap-1 whitespace-nowrap font-medium text-white hover:underline"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exit (Esc)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
