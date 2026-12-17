import { NavLink, useLocation } from 'react-router-dom';
import {
  Camera,
  Columns2,
  Compass,
  Download,
  FileText,
  Home,
  Keyboard,
  Monitor,
  Moon,
  MousePointerClick,
  Rocket,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import { useWorkbench } from '../../context/WorkbenchContext';

const DIAGNOSTIC_TEST_LINKS = [
  { label: 'Keyboard Test', to: '/keyboard-test', icon: Keyboard },
  { label: 'Display Test', to: '/tests/display', icon: Monitor },
  { label: 'Audio & Mic Test', to: '/tests/audio', icon: Volume2 },
  { label: 'Webcam Test', to: '/tests/webcam', icon: Camera },
  { label: 'Trackpad Test', to: '/tests/mouse', icon: MousePointerClick },
];

interface WorkbenchSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function WorkbenchSidebar({ mobileOpen, onCloseMobile }: WorkbenchSidebarProps) {
  const { pathname } = useLocation();
  const { theme, setTheme } = useWorkbench();

  const linkClass = (active: boolean) =>
    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
      active
        ? 'bg-orange-500/12 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
    }`;

  const navContent = (
    <div className="flex h-full flex-col bg-white text-slate-900 dark:bg-[#0D0F14] dark:text-slate-100">
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <NavLink
          to="/"
          onClick={onCloseMobile}
          className="flex flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
        >
          <div className="flex items-center gap-2.5">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0 text-orange-500"
            >
              <rect x="3" y="4" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="1.8" />
              <path d="M2 19H22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path
                d="M8.5 10L10.8 12.2L15.5 7.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span
              className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Laptop<span className="text-orange-500">Check</span>
            </span>
          </div>
          <span className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
            Test · Verify · Buy Smart
          </span>
        </NavLink>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10 lg:hidden"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-2">
        <ul className="space-y-1">
          <li>
            <NavLink to="/" end onClick={onCloseMobile} className={({ isActive }) => linkClass(isActive)}>
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Dashboard</span>
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/report"
              onClick={onCloseMobile}
              className={() =>
                linkClass(pathname === '/report' || pathname.startsWith('/report/'))
              }
            >
              <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>View Report</span>
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/compare"
              onClick={onCloseMobile}
              className={({ isActive }) => linkClass(isActive)}
            >
              <Columns2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Compare Laptops</span>
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/guide"
              onClick={onCloseMobile}
              className={({ isActive }) => linkClass(isActive)}
            >
              <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Windows Guide</span>
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/download"
              onClick={onCloseMobile}
              className={({ isActive }) => linkClass(isActive)}
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Download Scanner</span>
            </NavLink>
          </li>

          {DIAGNOSTIC_TEST_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={onCloseMobile}
                  className={({ isActive }) => linkClass(isActive)}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="space-y-3 p-3.5">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center dark:border-orange-500/25 dark:bg-[#141112]">
          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/15 text-orange-500">
            <Rocket className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
            Check Before You Buy!
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Inspect display, keys, audio, and specs on any used laptop.
          </p>
          <NavLink
            to="/keyboard-test"
            onClick={onCloseMobile}
            className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-lg bg-orange-500 px-3 text-xs font-semibold text-white transition-colors hover:bg-orange-600 whitespace-nowrap"
          >
            Start Testing →
          </NavLink>
        </div>

        <div
          role="group"
          aria-label="Theme switcher"
          className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-white/10 dark:bg-[#14171F]"
        >
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              theme === 'light'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Sun className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
            <span>Light</span>
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              theme === 'dark'
                ? 'bg-[#222632] text-white'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Moon className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
            <span>Dark</span>
          </button>
        </div>

        <p className="text-center text-[11px] text-slate-400 dark:text-slate-500">
          © 2026 LaptopCheck
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 dark:border-white/10 lg:block print:hidden">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden print:hidden">
          <div
            onClick={onCloseMobile}
            aria-hidden="true"
            className="fixed inset-0 bg-black/60"
          />
          <aside className="relative z-10 h-full w-64 border-r border-slate-200 dark:border-white/10">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
