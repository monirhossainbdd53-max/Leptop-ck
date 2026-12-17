import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Download, Menu, Search, X } from 'lucide-react';

interface SearchEntry {
  title: string;
  category: string;
  to: string;
  keywords: string;
}

const SEARCH_ENTRIES: SearchEntry[] = [
  { title: 'Dashboard', category: 'Overview', to: '/', keywords: 'home summary cpu ram battery' },
  { title: 'View Scan Report', category: 'Diagnostics', to: '/report', keywords: 'scan id upload json battery report pdf' },
  { title: 'Compare Laptops', category: 'Diagnostics', to: '/compare', keywords: 'compare side by side delta diff' },
  { title: 'Windows Hardware Guide', category: 'Diagnostics', to: '/guide', keywords: 'cpu ram motherboard gpu bios msinfo32 dxdiag powershell' },
  { title: 'Download Scanner', category: 'Diagnostics', to: '/download', keywords: 'exe ps1 powershell download' },
  { title: 'Keyboard Tester', category: 'Hardware Tests', to: '/keyboard-test', keywords: 'keys numpad shift spacebar' },
  { title: 'Display & Dead Pixel Test', category: 'Hardware Tests', to: '/tests/display', keywords: 'screen color pixel backlight' },
  { title: 'Speaker & Microphone Test', category: 'Hardware Tests', to: '/tests/audio', keywords: 'sound left right stereo mic' },
  { title: 'Webcam Test', category: 'Hardware Tests', to: '/tests/webcam', keywords: 'camera video resolution fps' },
  { title: 'Trackpad & Mouse Test', category: 'Hardware Tests', to: '/tests/mouse', keywords: 'click scroll drag touchpad' },
];

interface WorkbenchHeaderProps {
  onOpenMobileMenu: () => void;
}

export function WorkbenchHeader({ onOpenMobileMenu }: WorkbenchHeaderProps) {
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (event.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return SEARCH_ENTRIES;
    }
    return SEARCH_ENTRIES.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q),
    );
  }, [query]);

  const handleSelect = (to: string) => {
    setSearchOpen(false);
    setQuery('');
    navigate(to);
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm dark:border-white/10 dark:bg-[#0B0D12]/95 sm:px-6 lg:px-8 print:hidden">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5 lg:hidden"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-10 w-full max-w-md items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-left text-xs text-slate-500 transition-colors hover:border-slate-300 dark:border-white/10 dark:bg-[#12151E] dark:text-slate-400 dark:hover:border-white/20"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="truncate">Search features... (e.g. CPU, Battery, Test)</span>
            </span>
            <kbd className="hidden shrink-0 rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 sm:inline">
              Ctrl + K
            </kbd>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            to="/download"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-orange-500/40 bg-orange-500/10 px-3.5 text-xs font-semibold text-orange-600 transition-colors hover:bg-orange-500/20 dark:border-orange-500/40 dark:bg-orange-500/12 dark:text-orange-400 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Get Scanner</span>
          </Link>
        </div>
      </header>

      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search features"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-20"
          onClick={() => setSearchOpen(false)}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-white/15 dark:bg-[#12151E]"
          >
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-white/10">
              <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Type a test, hardware tool, or page..."
                aria-label="Search features"
                className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto dark:divide-white/5">
              {filtered.length === 0 ? (
                <li className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  No matching tool found.
                </li>
              ) : (
                filtered.map((item) => (
                  <li key={item.to}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item.to)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-white/5"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{item.category}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
