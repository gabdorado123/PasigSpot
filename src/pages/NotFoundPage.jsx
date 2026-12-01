import { Link } from 'react-router-dom';
import { Compass, ArrowLeft, MapPinOff } from 'lucide-react';

export default function NotFoundPage({ isAuthenticated = false }) {
  return (
    <div className="min-h-[75vh] bg-[#F8FAFC] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/90 p-8 shadow-2xs text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center mx-auto mb-4">
          <MapPinOff className="w-7 h-7" />
        </div>

        <span className="inline-block px-2.5 py-0.5 rounded bg-[#EEF4F9] text-[#1D5B96] text-xs font-bold uppercase tracking-wider mb-2">
          Error 404
        </span>

        <h1 className="text-2xl font-bold text-[#0A2E52] tracking-tight">
          Page not found
        </h1>

        <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
          The page or Pasig destination link you followed does not exist or may
          have been moved.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <Link
            to="/explore"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Compass className="w-4 h-4" />
            <span>Explore Spots</span>
          </Link>

          <Link
            to={isAuthenticated ? '/saved' : '/'}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isAuthenticated ? 'My Saved Spots' : 'Back to Home'}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}