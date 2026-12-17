import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { ScanReport } from '../types/diagnostic';

export type ThemeMode = 'dark' | 'light';

interface WorkbenchContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  activeReport: ScanReport | null;
  activeSourceLabel: string | null;
  setActiveReportData: (report: ScanReport | null, sourceLabel?: string | null) => void;
}

const THEME_STORAGE_KEY = 'laptopcheck_theme_v1';

const WorkbenchContext = createContext<WorkbenchContextValue | null>(null);

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage read failure
  }
  return 'dark';
}

export function WorkbenchProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [activeReport, setActiveReport] = useState<ScanReport | null>(null);
  const [activeSourceLabel, setActiveSourceLabel] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write failure
    }
  }, [theme]);

  const setActiveReportData = (report: ScanReport | null, sourceLabel?: string | null) => {
    setActiveReport(report);
    setActiveSourceLabel(sourceLabel ?? null);
  };

  return (
    <WorkbenchContext.Provider
      value={{
        theme,
        setTheme,
        activeReport,
        activeSourceLabel,
        setActiveReportData,
      }}
    >
      {children}
    </WorkbenchContext.Provider>
  );
}

export function useWorkbench() {
  const ctx = useContext(WorkbenchContext);
  if (!ctx) {
    throw new Error('useWorkbench must be used inside WorkbenchProvider');
  }
  return ctx;
}
