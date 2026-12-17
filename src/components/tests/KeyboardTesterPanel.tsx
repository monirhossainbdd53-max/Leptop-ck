import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  ARROW_CLUSTER_ROWS,
  COMPACT_NAV_ROW,
  getLayoutKeyCodes,
  MAIN_KEYBOARD_ROWS,
  NAV_UTILITY_KEYS,
  NUMPAD_KEYS,
  type KeyboardKeyDef,
  type KeyboardLayoutMode,
} from '../../data/keyboardLayouts';

interface KeyCapProps {
  keyDef: KeyboardKeyDef;
  isPressed: boolean;
  isTested: boolean;
  className?: string;
}

function KeyCap({ keyDef, isPressed, isTested, className = '' }: KeyCapProps) {
  const alignClass =
    keyDef.align === 'left'
      ? 'items-start justify-end pl-2.5 pb-1.5'
      : keyDef.align === 'right'
        ? 'items-end justify-end pr-2.5 pb-1.5'
        : 'items-center justify-center';

  const stateClasses = isPressed
    ? 'border-orange-700 bg-orange-600 text-white translate-y-[1px] shadow-none'
    : isTested
      ? 'border-orange-600 bg-orange-500 text-white shadow-[0_1px_0_0_rgba(234,88,12,0.5)]'
      : 'border-slate-300 bg-white text-slate-800 shadow-[0_1px_0_0_rgba(15,23,42,0.1)] dark:border-white/15 dark:bg-[#1A1D27] dark:text-slate-200 dark:shadow-[0_1px_0_0_rgba(0,0,0,0.45)]';

  const subLabelClasses =
    isPressed || isTested ? 'text-orange-100' : 'text-slate-400 dark:text-slate-500';

  return (
    <div
      data-key-code={keyDef.code}
      aria-label={`${keyDef.label} ${isPressed ? 'pressed' : isTested ? 'tested' : 'untested'}`}
      className={`flex select-none flex-col rounded border text-xs font-medium leading-tight transition-colors duration-75 ${alignClass} ${stateClasses} ${className}`}
    >
      {keyDef.subLabel && (
        <span className={`mb-0.5 text-[10px] font-normal leading-none ${subLabelClasses}`}>
          {keyDef.subLabel}
        </span>
      )}
      <span className="whitespace-nowrap">{keyDef.label}</span>
    </div>
  );
}

interface LastKeyInfo {
  code: string;
  key: string;
}

interface KeyboardTesterPanelProps {
  headingLevel?: 'h1' | 'h2';
  inlineMode?: boolean;
}

export function KeyboardTesterPanel({
  headingLevel = 'h2',
  inlineMode = false,
}: KeyboardTesterPanelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [layoutMode, setLayoutMode] = useState<KeyboardLayoutMode>('compact');
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(() => new Set());
  const [testedKeys, setTestedKeys] = useState<Set<string>>(() => new Set());
  const [lastKey, setLastKey] = useState<LastKeyInfo | null>(null);

  const layoutKeyCodes = useMemo(() => getLayoutKeyCodes(layoutMode), [layoutMode]);

  const testedCount = useMemo(() => {
    let count = 0;
    for (const code of layoutKeyCodes) {
      if (testedKeys.has(code)) {
        count += 1;
      }
    }
    return count;
  }, [layoutKeyCodes, testedKeys]);

  const totalCount = layoutKeyCodes.length;
  const remainingCount = Math.max(totalCount - testedCount, 0);

  const handleReset = useCallback(() => {
    setPressedKeys(new Set());
    setTestedKeys(new Set());
    setLastKey(null);
  }, []);

  useEffect(() => {
    const isEditableTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) {
        return false;
      }
      const tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
    };

    const isDialogOpen = () => Boolean(document.querySelector('[role="dialog"]'));

    const shouldPreventDefault = (event: KeyboardEvent) => {
      if (!inlineMode) {
        return true;
      }
      // On the home page, keep browser shortcuts (Ctrl/Cmd + K/R/etc.) intact
      if (event.ctrlKey || event.metaKey) {
        return false;
      }
      // Lock Space/Arrow/Tab scrolling only when the keyboard surface has focus
      if (
        event.key === ' ' ||
        event.key === 'Tab' ||
        event.key.startsWith('Arrow') ||
        event.key === 'PageUp' ||
        event.key === 'PageDown'
      ) {
        return Boolean(containerRef.current?.contains(document.activeElement));
      }
      return false;
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target) || isDialogOpen()) {
        return;
      }

      if (shouldPreventDefault(event)) {
        event.preventDefault();
      }

      const code = event.code;
      if (!code) {
        return;
      }

      setPressedKeys((prev) => {
        if (prev.has(code)) {
          return prev;
        }
        const next = new Set(prev);
        next.add(code);
        return next;
      });

      setTestedKeys((prev) => {
        if (prev.has(code)) {
          return prev;
        }
        const next = new Set(prev);
        next.add(code);
        return next;
      });

      setLastKey({
        code,
        key: event.key === ' ' ? 'Space' : event.key,
      });
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target) || isDialogOpen()) {
        return;
      }

      if (shouldPreventDefault(event)) {
        event.preventDefault();
      }

      const code = event.code;
      if (!code) {
        return;
      }

      setTestedKeys((prev) => {
        if (prev.has(code)) {
          return prev;
        }
        const next = new Set(prev);
        next.add(code);
        return next;
      });

      setPressedKeys((prev) => {
        if (!prev.has(code)) {
          return prev;
        }
        const next = new Set(prev);
        next.delete(code);
        return next;
      });

      setLastKey((prev) =>
        prev?.code === code
          ? prev
          : {
              code,
              key: event.key === ' ' ? 'Space' : event.key,
            },
      );
    };

    const handleWindowBlur = () => {
      setPressedKeys(new Set());
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [inlineMode]);

  const progressPercent = totalCount > 0 ? Math.round((testedCount / totalCount) * 100) : 0;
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
            Keyboard Tester
          </HeadingTag>
          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Press every key on your Windows keyboard. Detected keys fill in solid orange so missed or unresponsive keys stand out immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Keyboard layout"
            className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-white/10 dark:bg-[#161923]"
          >
            <button
              type="button"
              onClick={() => setLayoutMode('compact')}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                layoutMode === 'compact'
                  ? 'bg-orange-500 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Laptop Layout
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('full')}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                layoutMode === 'full'
                  ? 'bg-orange-500 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              With Numpad
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <section
        ref={containerRef}
        tabIndex={inlineMode ? 0 : undefined}
        aria-label="Interactive keyboard tester"
        className="overflow-hidden rounded-xl border border-slate-200 bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 dark:border-white/10 dark:bg-[#12151E]"
      >
        <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3.5 dark:border-white/10 dark:bg-[#161923] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums sm:text-sm">
            <span className="font-semibold text-slate-900 dark:text-white">
              Tested: {testedCount} / {totalCount}
            </span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-600 dark:text-slate-400">Remaining: {remainingCount}</span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-xs font-semibold text-orange-600 dark:text-orange-400">
              {progressPercent}%
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span>Last key:</span>
            <span className="font-mono font-medium text-slate-900 dark:text-white">
              {lastKey ? `${lastKey.key} (${lastKey.code})` : 'None'}
            </span>
          </div>
        </div>

        <div className="h-1 w-full bg-slate-100 dark:bg-white/5" aria-hidden="true">
          <div
            className="h-full origin-left bg-orange-500 transition-transform duration-150"
            style={{ transform: `scaleX(${progressPercent / 100})` }}
          />
        </div>

        <div className="overflow-x-auto bg-slate-100/80 p-4 dark:bg-[#0D0F14] sm:p-6">
          <div
            className={`mx-auto flex items-end gap-4 rounded-xl border border-slate-300 bg-slate-200/70 p-3.5 dark:border-white/10 dark:bg-[#12151E] ${
              layoutMode === 'full' ? 'min-w-[1040px]' : 'min-w-[820px]'
            }`}
          >
            <div className="flex flex-1 flex-col gap-1.5">
              {MAIN_KEYBOARD_ROWS.map((row) => (
                <div
                  key={row.id}
                  className="grid gap-1.5"
                  style={{ gridTemplateColumns: 'repeat(120, minmax(0, 1fr))' }}
                >
                  {row.keys.map((keyDef) => (
                    <div
                      key={keyDef.code}
                      style={{
                        gridColumn: `span ${Math.round((keyDef.span ?? 4) * 2)} / span ${Math.round((keyDef.span ?? 4) * 2)}`,
                      }}
                    >
                      <KeyCap
                        keyDef={keyDef}
                        isPressed={pressedKeys.has(keyDef.code)}
                        isTested={testedKeys.has(keyDef.code)}
                        className={row.id === 'function' ? 'h-9' : 'h-12'}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {layoutMode === 'compact' ? (
              <div className="flex w-[144px] shrink-0 flex-col justify-between gap-1.5">
                <div className="grid grid-cols-3 gap-1.5">
                  {COMPACT_NAV_ROW.map((keyDef) => (
                    <KeyCap
                      key={keyDef.code}
                      keyDef={keyDef}
                      isPressed={pressedKeys.has(keyDef.code)}
                      isTested={testedKeys.has(keyDef.code)}
                      className="h-9 text-[11px]"
                    />
                  ))}
                </div>

                <div className="h-[108px]" aria-hidden="true" />

                <div className="flex flex-col gap-1.5">
                  {ARROW_CLUSTER_ROWS.map((row) => (
                    <div key={row.id} className="grid grid-cols-3 gap-1.5">
                      {row.keys.map((keyDef, idx) =>
                        keyDef ? (
                          <KeyCap
                            key={keyDef.code}
                            keyDef={keyDef}
                            isPressed={pressedKeys.has(keyDef.code)}
                            isTested={testedKeys.has(keyDef.code)}
                            className="h-12 text-sm"
                          />
                        ) : (
                          <div key={`${row.id}-empty-${idx}`} aria-hidden="true" />
                        ),
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="flex w-[144px] shrink-0 flex-col justify-between gap-1.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    {NAV_UTILITY_KEYS.slice(0, 3).map((keyDef) => (
                      <KeyCap
                        key={keyDef.code}
                        keyDef={keyDef}
                        isPressed={pressedKeys.has(keyDef.code)}
                        isTested={testedKeys.has(keyDef.code)}
                        className="h-9 text-[11px]"
                      />
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {NAV_UTILITY_KEYS.slice(3, 9).map((keyDef) => (
                      <KeyCap
                        key={keyDef.code}
                        keyDef={keyDef}
                        isPressed={pressedKeys.has(keyDef.code)}
                        isTested={testedKeys.has(keyDef.code)}
                        className="h-12 text-[11px]"
                      />
                    ))}
                  </div>

                  <div className="h-12" aria-hidden="true" />

                  <div className="flex flex-col gap-1.5">
                    {ARROW_CLUSTER_ROWS.map((row) => (
                      <div key={row.id} className="grid grid-cols-3 gap-1.5">
                        {row.keys.map((keyDef, idx) =>
                          keyDef ? (
                            <KeyCap
                              key={keyDef.code}
                              keyDef={keyDef}
                              isPressed={pressedKeys.has(keyDef.code)}
                              isTested={testedKeys.has(keyDef.code)}
                              className="h-12 text-sm"
                            />
                          ) : (
                            <div key={`${row.id}-empty-${idx}`} aria-hidden="true" />
                          ),
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid w-[194px] shrink-0 grid-cols-4 gap-1.5 self-end">
                  {NUMPAD_KEYS.map((keyDef) => (
                    <KeyCap
                      key={keyDef.code}
                      keyDef={keyDef}
                      isPressed={pressedKeys.has(keyDef.code)}
                      isTested={testedKeys.has(keyDef.code)}
                      className={`${
                        keyDef.rowSpan === 2 ? 'h-[102px] row-span-2' : 'h-12'
                      } ${keyDef.colSpan === 2 ? 'col-span-2' : ''} text-[11px]`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3.5 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-2">
              <span
                className="h-3.5 w-3.5 rounded-sm border border-slate-300 bg-white dark:border-white/15 dark:bg-[#1A1D27]"
                aria-hidden="true"
              />
              Untested
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded-sm border border-orange-600 bg-orange-500" aria-hidden="true" />
              Tested
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded-sm border border-orange-700 bg-orange-600" aria-hidden="true" />
              Pressed
            </span>
          </div>

          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {inlineMode
              ? 'Click inside the keyboard before testing Space or Arrow keys. Hardware Fn keys and OS shortcuts cannot be captured.'
              : 'Browser limit: Hardware Fn keys and OS shortcuts (such as Ctrl+Alt+Del or Win+L) cannot be captured by a website.'}
          </p>
        </div>
      </section>
    </div>
  );
}
