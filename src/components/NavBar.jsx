import { Bookmark, Compass, LogOut, ShieldCheck } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

function BrandLogo() {
  return (
    <img
      src="/images/pasigspot-logo.png"
      alt="PasigSpot"
      className="h-12 w-auto object-contain"
    />
  );
}

export default function Navbar({
  savedCount = 0,
  user = null,
  onLogout,
  isAdminPage = false,
}) {
  const { pathname } = useLocation();

  const linkClass = (path) =>
    `inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
      pathname === path
        ? 'bg-[#EEF4F9] text-[#0A2E52] font-semibold'
        : 'text-slate-600 hover:bg-slate-50 hover:text-[#0A2E52]'
    }`;

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200/90 bg-white shadow-2xs">
      <nav className="mx-auto flex min-h-20 max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-10">
        <Link to="/" className="flex items-center gap-3">
          <BrandLogo />
          <span className="hidden text-xs font-bold uppercase tracking-wide text-[#0A2E52] sm:block">
            PasigSpot
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-1">
          {isAdminPage ? (
            <Link
              to="/explore"
              target="_blank"
              rel="noreferrer"
              className={linkClass('/explore')}
            >
              <Compass className="h-4 w-4" />
              View public directory
            </Link>
          ) : (
            <>
              <Link to="/explore" className={linkClass('/explore')}>
                <Compass className="h-4 w-4" />
                Explore Spots
              </Link>

              {user && (
                <Link to="/saved" className={linkClass('/saved')}>
                  <Bookmark className="h-4 w-4" />
                  Saved
                  <span className="rounded-md bg-white/80 px-1.5 text-xs">
                    {savedCount}
                  </span>
                </Link>
              )}

              {user?.role === 'Admin' && (
                <Link to="/admin" className={linkClass('/admin')}>
                  <ShieldCheck className="h-4 w-4" />
                  Admin
                </Link>
              )}
            </>
          )}

          {user ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0A2E52]"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          ) : (
            <>
              <Link to="/login" className={linkClass('/login')}>
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-[#0A2E52] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#07213C]"
              >
                Create account
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
