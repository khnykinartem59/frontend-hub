import { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';

import { AppErrorBoundary } from '../components/AppErrorBoundary';
import { RouteFallback } from '../components/RouteFallback';

import { Footer } from './Footer';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { Sidebar } from './Sidebar';

export function ShellLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="shell">
      <a className="shell__skip-link" href="#main-content">
        Перейти к содержанию
      </a>

      <Header onOpenMenu={() => setMenuOpen(true)} />
      <Sidebar />

      <main className="shell__main" id="main-content">
        <div className="shell__content">
          <AppErrorBoundary key={location.pathname}>
            <Suspense fallback={<RouteFallback />}>
              <Outlet />
            </Suspense>
          </AppErrorBoundary>
        </div>
      </main>

      <Footer />

      <MobileNav onClose={() => setMenuOpen(false)} open={menuOpen} />
    </div>
  );
}
