import { Link } from 'react-router-dom';
import { ShieldAlert, Compass, LogIn } from 'lucide-react';

export default function UnauthorizedPage({ user = null }) {
  return (
    <div className="min-h-[75vh] bg-[#F8FAFC] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/90 p-8 shadow-2xs text-center">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-7 h-7" />
        </div>

        <span className="inline-block px-2.5 py-0.5 rounded bg-amber-50 text-amber-700 text-xs font-bold uppercase tracking-wider mb-2">
          Error 403 • Restricted Access
        </span>

        <h1 className="text-2xl font-bold text-[#0A2E52] tracking-tight">
          Administrator access required
        </h1>

        <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
          {user
            ? `You are currently signed in as ${user.full_name} (${
                user.role || 'Visitor'
              }). Only Pasig City Tourism Office administrators can open this section.`
            : 'Please sign in with an administrator account to access the PasigSpot management dashboard.'}
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <Link
            to="/explore"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Compass className="w-4 h-4" />
            <span>Back to Explore</span>
          </Link>

          {!user && (
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#0A2E52] transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Admin Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}