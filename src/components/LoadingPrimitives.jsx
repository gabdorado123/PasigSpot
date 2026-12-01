import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { WifiOff, Loader2, RefreshCw } from 'lucide-react';

/**
 * Accessible inline spinner for buttons, cards, and async actions.
 */
export function Spinner({
  size = 'sm',
  variant = 'navy',
  label = 'Loading...',
  className = '',
}) {
  const sizeClasses = {
    xs: 'w-3.5 h-3.5',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-7 h-7',
  };

  const colorClasses = {
    navy: 'text-[#0A2E52]',
    blue: 'text-[#1D5B96]',
    white: 'text-white',
    muted: 'text-slate-400',
  };

  return (
    <span
      role="status"
      aria-label={label}
      className={`inline-flex items-center justify-center shrink-0 ${className}`}
    >
      <Loader2
        className={`animate-spin ${sizeClasses[size] || sizeClasses.sm} ${
          colorClasses[variant] || colorClasses.navy
        }`}
        aria-hidden="true"
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}

/**
 * Top slim progress indicator triggered on every route change.
 * Gives immediate visual feedback when navigating on slow connections.
 */
export function RouteProgressBar() {
  const { pathname, search } = useLocation();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    setProgress(28);

    const step1 = setTimeout(() => setProgress(68), 90);
    const step2 = setTimeout(() => setProgress(92), 210);
    const finish = setTimeout(() => {
      setProgress(100);
      setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 180);
    }, 340);

    return () => {
      clearTimeout(step1);
      clearTimeout(step2);
      clearTimeout(finish);
    };
  }, [pathname, search]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 z-50 h-0.5 bg-transparent pointer-events-none"
    >
      <div
        style={{ width: `${progress}%` }}
        className="h-full bg-gradient-to-r from-[#1D5B96] via-[#0A2E52] to-sky-400 transition-all duration-200 ease-out"
      />
    </div>
  );
}

/**
 * Global connectivity monitor banner (offline or weak signal).
 */
export function NetworkStatusBanner() {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [justReconnected, setJustReconnected] = useState(false);

  useEffect(() => {
    const handleOffline = () => {
      setIsOffline(true);
      setJustReconnected(false);
    };

    const handleOnline = () => {
      setIsOffline(false);
      setJustReconnected(true);
      setTimeout(() => setJustReconnected(false), 3200);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (!isOffline && !justReconnected) return null;

  if (isOffline) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="w-full bg-amber-950 text-amber-50 text-xs py-2 px-4 border-b border-amber-800/60"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center">
          <WifiOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span>
            You are currently offline. Showing cached Pasig destinations and
            saved routes.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full bg-emerald-900 text-emerald-50 text-xs py-1.5 px-4"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center">
        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
        <span>Connection restored. Directory is up to date.</span>
      </div>
    </div>
  );
}

/**
 * Reassuring status pill shown when data loading takes longer than 2.2s.
 */
export function SlowConnectionNotice({ onRetry }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-5 rounded-xl bg-amber-50/90 border border-amber-200/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-amber-900"
    >
      <div className="flex items-center gap-2.5">
        <Spinner size="sm" variant="navy" label="Loading directory" />
        <span>
          <strong className="font-semibold">Weak signal detected:</strong>{' '}
          Loading Pasig destinations and commute schedules...
        </span>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-300/80 text-xs font-semibold text-[#0A2E52] hover:bg-amber-100/50 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
}

/**
 * Base pulse placeholder block.
 */
export function SkeletonBlock({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-slate-200/80 ${className}`}
    />
  );
}

/**
 * Structural skeleton matching SpotCard dimensions to prevent layout shift.
 */
export function SpotCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="h-full bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col"
    >
      {/* Cover Photo Placeholder */}
      <div className="relative h-60 sm:h-64 w-full bg-slate-200/75 animate-pulse shrink-0">
        <div className="absolute top-3.5 left-3.5 h-6 w-28 rounded-lg bg-white/80" />
        <div className="absolute top-3.5 right-3.5 h-9 w-9 rounded-xl bg-white/80" />
      </div>

      {/* Card Body Placeholder */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <SkeletonBlock className="h-6 w-3/5" />
          <SkeletonBlock className="h-5 w-14 rounded-md" />
        </div>

        {/* Rating Row */}
        <div className="flex items-center gap-2 mb-3.5">
          <SkeletonBlock className="h-4 w-24" />
          <SkeletonBlock className="h-4 w-16" />
        </div>

        {/* 2-Line Description */}
        <div className="space-y-2 mb-4">
          <SkeletonBlock className="h-3.5 w-full" />
          <SkeletonBlock className="h-3.5 w-4/5" />
        </div>

        {/* Metadata Row */}
        <div className="flex items-center gap-4 mb-4">
          <SkeletonBlock className="h-3.5 w-28" />
          <SkeletonBlock className="h-3.5 w-32" />
        </div>

        {/* Transit Chip */}
        <SkeletonBlock className="h-7 w-44 rounded-lg mb-5" />

        {/* Pinned Footer */}
        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <SkeletonBlock className="h-2.5 w-16" />
            <SkeletonBlock className="h-5 w-24" />
          </div>
          <SkeletonBlock className="h-9 w-28 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/**
 * Structural skeleton for SpotDetailsPage while destination data hydrates.
 */
export function SpotDetailsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading destination details"
      className="min-h-screen bg-[#F6F8FB] pb-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-5 pb-4">
        <SkeletonBlock className="h-9 w-24 rounded-xl bg-white border border-slate-200/80" />
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Hero Card Skeleton */}
        <section className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-7 lg:p-9 shadow-2xs mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Gallery Skeleton */}
            <div className="lg:col-span-6">
              <SkeletonBlock className="aspect-[4/3] w-full rounded-xl" />
              <div className="grid grid-cols-4 gap-3 mt-3">
                {[0, 1, 2, 3].map((idx) => (
                  <SkeletonBlock
                    key={idx}
                    className="aspect-[4/3] w-full rounded-lg"
                  />
                ))}
              </div>
            </div>

            {/* Right Info Skeleton */}
            <div className="lg:col-span-6 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2.5 flex-1">
                  <SkeletonBlock className="h-5 w-28 rounded" />
                  <SkeletonBlock className="h-8 w-4/5" />
                </div>
                <div className="flex gap-2">
                  <SkeletonBlock className="h-9 w-20 rounded-xl" />
                  <SkeletonBlock className="h-9 w-20 rounded-xl" />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <SkeletonBlock className="h-4 w-28" />
                <SkeletonBlock className="h-4 w-20" />
                <SkeletonBlock className="h-5 w-16 rounded-full" />
              </div>

              <SkeletonBlock className="h-20 w-full rounded-xl" />

              <div className="pt-4 border-t border-slate-100 space-y-4">
                <SkeletonBlock className="h-5 w-full" />
                <SkeletonBlock className="h-5 w-3/4" />
                <SkeletonBlock className="h-5 w-5/6" />
              </div>
            </div>
          </div>
        </section>

        {/* Overview & Commute Two-Column Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200/90 p-6 sm:p-7 space-y-4">
            <SkeletonBlock className="h-8 w-48" />
            <SkeletonBlock className="h-5 w-3/4" />
            <SkeletonBlock className="h-24 w-full" />
            <SkeletonBlock className="h-32 w-full rounded-xl" />
          </div>
          <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200/90 p-6 sm:p-7 space-y-4">
            <SkeletonBlock className="h-7 w-44" />
            <SkeletonBlock className="h-36 w-full rounded-xl" />
            <SkeletonBlock className="h-32 w-full rounded-xl" />
          </div>
        </div>
      </main>
    </div>
  );
}