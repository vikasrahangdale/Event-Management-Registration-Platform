import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, CalendarRange, X, ShieldCheck, LayoutDashboard } from 'lucide-react';
import ThemeToggle from '../components/common/ThemeToggle';
import { useAuth } from '../context/AuthContext';

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  const navLinks = [
    { label: 'Explore Events', to: '/' },
    { label: 'For Organizers', to: '/login' },
    { label: 'Admin', to: '/admin/login' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-main">
      <header className="sticky top-0 z-40 border-b border-theme bg-white/95 dark:bg-[#183037]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#34A99D] flex items-center justify-center">
              <CalendarRange className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-base tracking-tight text-main">EventPulse</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`transition-colors hover:text-[#34A99D] dark:hover:text-[#E5CB90] ${
                  location.pathname === item.to ? 'text-[#34A99D] dark:text-[#E5CB90] font-semibold' : 'text-muted'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <ThemeToggle />
            {isAuthenticated ? (
              <Link to={role === 'admin' ? '/admin/dashboard' : '/dashboard'} className="btn btn-primary btn-sm">
                {role === 'admin' ? <ShieldCheck className="w-4 h-4" /> : <LayoutDashboard className="w-4 h-4" />}
                {role === 'admin' ? 'Admin Console' : 'Dashboard'}
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Sign in
                </Link>
                <Link to="/signup" className="btn btn-primary btn-sm">
                  Get started
                </Link>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
              className="p-2 rounded-xl border border-theme text-main cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-theme bg-white dark:bg-[#183037] px-4 py-4 space-y-3">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-sm font-medium text-main"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-theme flex flex-col gap-2">
              {isAuthenticated ? (
                <Link
                  to={role === 'admin' ? '/admin/dashboard' : '/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="btn btn-primary btn-sm w-full"
                >
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn btn-outline btn-sm w-full">
                    Sign in
                  </Link>
                  <Link to="/signup" onClick={() => setMobileOpen(false)} className="btn btn-primary btn-sm w-full">
                    Create Organization
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-theme bg-[#FFF3C8]/65 dark:bg-[#183037] py-8 mt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-main">EventPulse</span>
            <span>— Event Management &amp; Registration</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/login" className="hover:text-main transition-colors">
              Organizer login
            </Link>
            <Link to="/signup" className="hover:text-main transition-colors">
              Register organization
            </Link>
            <Link to="/admin/login" className="hover:text-main transition-colors">
              Super admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
