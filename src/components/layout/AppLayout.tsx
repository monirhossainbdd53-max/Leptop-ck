import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { WorkbenchSidebar } from './WorkbenchSidebar';
import { WorkbenchHeader } from './WorkbenchHeader';

export function AppLayout() {
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-[#090B10] dark:text-slate-100">
      <WorkbenchSidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <WorkbenchHeader onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
