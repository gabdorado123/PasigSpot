import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Ship,
  Bus,
  Clock,
  Wallet,
  RotateCcw,
  MapPin,
  AlertTriangle,
  X,
} from 'lucide-react';
import {
  QUICK_ORIGINS,
  generateGroundedSakayRoute,
} from '../data/pasigTransitData';
import { getConfiguredNetworkDelay } from '../data/pasigSpotsStore';
import { Spinner, SkeletonBlock } from './LoadingPrimitives';

const OUT_OF_COVERAGE_KEYWORDS = [
  'baguio',
  'cebu',
  'davao',
  'iloilo',
  'palawan',
  'boracay',
  'zamboanga',
  'bacolod',
  'cagayan de oro',
  'general santos',
  'subic',
  'clark',
  'batangas',
  'tagaytay',
  'pampanga',
  'bulacan',
  'laguna',
  'cavite',
  'no route',
  'unavailable',
  'unknown',
];

function getShortSpotName(spot) {
  if (!spot?.name) return 'your destination';
  const parenMatch = spot.name.match(/\(([^)]+)\)/);
  return parenMatch ? parenMatch[1] : spot.name;
}

function resolveInitialMode(spot, user) {
  if (user?.preferredTransit) {
    return user.preferredTransit === 'Pasig River Ferry' ? 'ferry' : 'jeepney';
  }
  return Number(spot?.is_ferry_accessible) === 1 ? 'ferry' : 'jeepney';
}

function isUnverifiableOrigin(rawOrigin) {
  const cleaned = (rawOrigin || '').trim().toLowerCase();
  if (cleaned.length < 3 || !/[a-z]/i.test(cleaned)) {
    return true;
  }
  return OUT_OF_COVERAGE_KEYWORDS.some((keyword) => cleaned.includes(keyword));
}

function resolveRoutePlan({ spot, origin, mode }) {
  if (!spot || isUnverifiableOrigin(origin)) {
    return null;
  }
  const plan = generateGroundedSakayRoute({ spot, origin, mode });
  if (
    !plan ||
    plan.unavailable ||
    !Array.isArray(plan.steps) ||
    plan.steps.length === 0
  ) {
    return null;
  }
  return plan;
}

export default function CommutePlannerCard({ spot, user }) {
  const savedOrigin = (user?.defaultOrigin || '').trim();

  const initialPlan = useMemo(() => {
    if (!savedOrigin || !spot) return null;
    return resolveRoutePlan({
      spot,
      origin: savedOrigin,
      mode: resolveInitialMode(spot, user),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [mode, setMode] = useState(() => resolveInitialMode(spot, user));
  const [origin, setOrigin] = useState(savedOrigin);
  const [searchedOrigin, setSearchedOrigin] = useState(savedOrigin);
  const [status, setStatus] = useState(() => {
    if (!savedOrigin || !spot) return 'idle';
    return initialPlan ? 'success' : 'empty';
  });
  const [generatedPlan, setGeneratedPlan] = useState(initialPlan);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isSlowLookup, setIsSlowLookup] = useState(false);

  const inputRef = useRef(null);
  const searchTimerRef = useRef(null);
  const progressTimerRef = useRef(null);
  const slowTimerRef = useRef(null);

  const clearPendingTimers = () => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    if (progressTimerRef.current) {
      clearTimeout(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    if (slowTimerRef.current) {
      clearTimeout(slowTimerRef.current);
      slowTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearPendingTimers();
  }, []);

  useEffect(() => {
    clearPendingTimers();

    const initialMode = resolveInitialMode(spot, user);
    const nextOrigin = (user?.defaultOrigin || '').trim();

    setMode(initialMode);
    setOrigin(nextOrigin);
    setSearchedOrigin(nextOrigin);
    setLoadingProgress(0);
    setIsSlowLookup(false);

    if (nextOrigin && spot) {
      const plan = resolveRoutePlan({
        spot,
        origin: nextOrigin,
        mode: initialMode,
      });
      setGeneratedPlan(plan);
      setStatus(plan ? 'success' : 'empty');
    } else {
      setGeneratedPlan(null);
      setStatus('idle');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    spot?.spot_id,
    spot?.is_ferry_accessible,
    user?.defaultOrigin,
    user?.preferredTransit,
  ]);

  const quickOrigins = useMemo(() => {
    if (!savedOrigin) return QUICK_ORIGINS;
    const exists = QUICK_ORIGINS.some(
      (item) => item.toLowerCase() === savedOrigin.toLowerCase()
    );
    return exists ? QUICK_ORIGINS : [savedOrigin, ...QUICK_ORIGINS];
  }, [savedOrigin]);

  const startRouteSearch = (targetOrigin, targetMode) => {
    const cleanOrigin = (targetOrigin || '').trim();
    if (!cleanOrigin) return;

    clearPendingTimers();

    const lookupDuration = Math.max(850, getConfiguredNetworkDelay());

    setOrigin(cleanOrigin);
    setSearchedOrigin(cleanOrigin);
    setStatus('loading');
    setLoadingProgress(18);
    setIsSlowLookup(false);

    progressTimerRef.current = setTimeout(() => {
      setLoadingProgress(78);
    }, 60);

    slowTimerRef.current = setTimeout(() => {
      setIsSlowLookup(true);
    }, 1800);

    searchTimerRef.current = setTimeout(() => {
      const plan = resolveRoutePlan({
        spot,
        origin: cleanOrigin,
        mode: targetMode,
      });

      setGeneratedPlan(plan);
      setStatus(plan ? 'success' : 'empty');
      setLoadingProgress(100);
      setIsSlowLookup(false);
      searchTimerRef.current = null;
    }, lookupDuration);
  };

  const handleModeChange = (nextMode) => {
    setMode(nextMode);

    if (origin.trim()) {
      startRouteSearch(origin, nextMode);
    }
  };

  const handleGenerate = (e, overrideOrigin) => {
    if (e) e.preventDefault();
    const targetOrigin = (overrideOrigin ?? origin).trim();
    if (!targetOrigin || status === 'loading') return;

    startRouteSearch(targetOrigin, mode);
  };

  const handleOriginInputChange = (e) => {
    const nextValue = e.target.value;
    setOrigin(nextValue);

    if (status === 'loading' || status === 'empty') {
      clearPendingTimers();
      setLoadingProgress(0);
      setIsSlowLookup(false);
      setStatus('idle');
    }
  };

  const handleClearOriginInput = () => {
    clearPendingTimers();
    setOrigin('');
    setSearchedOrigin('');
    setGeneratedPlan(null);
    setLoadingProgress(0);
    setIsSlowLookup(false);
    setStatus('idle');
    inputRef.current?.focus();
  };

  const handleCancelRequest = () => {
    clearPendingTimers();
    setLoadingProgress(0);
    setIsSlowLookup(false);
    setStatus('idle');
  };

  const handleChangeStartingPoint = () => {
    clearPendingTimers();
    setLoadingProgress(0);
    setIsSlowLookup(false);
    setStatus('idle');
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  };

  const handleReset = () => {
    clearPendingTimers();
    setOrigin('');
    setSearchedOrigin('');
    setGeneratedPlan(null);
    setLoadingProgress(0);
    setIsSlowLookup(false);
    setStatus('idle');
  };

  const shortName = getShortSpotName(spot);
  const isClosed = Boolean(spot && spot.status !== 'Open');
  const isLoading = status === 'loading';
  const isEmpty = status === 'empty';
  const hasOriginText = Boolean(origin.trim());
  const isCtaDisabled = !hasOriginText || isLoading;

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs">
      {/* Header */}
      <h2 className="text-lg sm:text-xl font-bold text-[#0A2E52] tracking-tight">
        Plan Your Commute
      </h2>
      <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-5">
        Enter your starting point for a step-by-step Pasig River Ferry or
        jeepney route and fare estimate.
      </p>

      {/* Closed / Maintenance Spot Warning */}
      {isClosed && (
        <div
          role="alert"
          className="mb-5 rounded-xl bg-amber-50/90 border border-amber-200 px-4 py-3.5 flex items-start gap-3"
        >
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-amber-900">
              Destination Currently Closed / Under Maintenance
            </p>
            <p className="text-xs text-amber-800/90 mt-0.5 leading-relaxed">
              {spot.closure_note ||
                `${shortName} is temporarily closed to visitors. Route directions below are for reference only—confirm reopening status before traveling.`}
            </p>
          </div>
        </div>
      )}

      {/* Mode Switcher Tabs */}
      <div
        role="tablist"
        aria-label="Commute transport mode"
        className="flex flex-wrap items-center gap-2 mb-5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'ferry'}
          onClick={() => handleModeChange('ferry')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs sm:text-sm transition-colors cursor-pointer ${
            mode === 'ferry'
              ? 'bg-[#EEF4F9] border-[#1D5B96]/30 text-[#0A2E52] font-semibold'
              : 'bg-white border-slate-200 text-slate-600 hover:text-[#0A2E52] hover:bg-slate-50 font-medium'
          }`}
        >
          <Ship className="w-4 h-4 shrink-0" />
          <span>Pasig River Ferry</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'jeepney'}
          onClick={() => handleModeChange('jeepney')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs sm:text-sm transition-colors cursor-pointer ${
            mode === 'jeepney'
              ? 'bg-[#EEF4F9] border-[#1D5B96]/30 text-[#0A2E52] font-semibold'
              : 'bg-white border-slate-200 text-slate-600 hover:text-[#0A2E52] hover:bg-slate-50 font-medium'
          }`}
        >
          <Bus className="w-4 h-4 shrink-0" />
          <span>Jeepney / Tricycle</span>
        </button>
      </div>

      {/* Custom Origin Input + Quick Origin Chips */}
      <form onSubmit={handleGenerate}>
        <div className="mb-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <label
              htmlFor="commute-starting-point"
              className="block text-xs font-bold text-[#0A2E52]"
            >
              Starting point
            </label>
            {savedOrigin &&
              origin.trim().toLowerCase() === savedOrigin.toLowerCase() && (
                <span className="text-[11px] font-medium text-[#1D5B96]">
                  From your profile defaults
                </span>
              )}
          </div>
          <div className="relative flex items-center">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              ref={inputRef}
              id="commute-starting-point"
              type="text"
              value={origin}
              onChange={handleOriginInputChange}
              placeholder="e.g., MRT Shaw Crossing, RTU Boni, Taytay / Cainta..."
              className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-10 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#0A2E52] focus:ring-2 focus:ring-[#0A2E52]/10"
            />
            {origin && (
              <button
                type="button"
                onClick={handleClearOriginInput}
                aria-label="Clear starting point"
                className="absolute right-3 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Popular Origin Quick Chips */}
        <div className="flex flex-wrap items-center gap-1.5 mb-6">
          <span className="text-[11px] font-medium text-slate-400 mr-1">
            Popular:
          </span>
          {quickOrigins.map((chip) => {
            const isSelected =
              origin.trim().toLowerCase() === chip.toLowerCase();
            return (
              <button
                key={chip}
                type="button"
                disabled={isLoading}
                onClick={() => handleGenerate(null, chip)}
                className={`px-2.5 py-1 rounded-lg text-[11px] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                  isSelected
                    ? 'bg-[#0A2E52] text-white font-semibold'
                    : 'bg-slate-50 border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-[#0A2E52]'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        {/* Generate / Loading / Try Again CTA Button */}
        <button
          type="submit"
          disabled={isCtaDisabled}
          aria-busy={isLoading}
          className={`w-full py-3 px-5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
            isLoading
              ? 'bg-slate-200 text-slate-600 cursor-not-allowed'
              : hasOriginText
              ? 'bg-[#0A2E52] hover:bg-[#07213C] text-white shadow-xs cursor-pointer'
              : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
          }`}
        >
          {isLoading && (
            <Spinner size="sm" variant="muted" label="Finding commute route" />
          )}
          <span>
            {isLoading
              ? 'Finding route...'
              : isEmpty
              ? 'Try again'
              : 'Generate Commute Route'}
          </span>
        </button>
      </form>

      {/* Divider */}
      <div className="border-t border-slate-100 my-6" />

      {/* Output Area: Loading, Unavailable/Empty, Guided Placeholder, or Grounded 3-Step Route */}
      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="bg-[#EEF5FC] rounded-xl px-6 py-8 text-center"
        >
          <div className="w-11 h-11 rounded-full bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center mx-auto mb-3.5">
            <Spinner size="md" variant="navy" label="Calculating route" />
          </div>

          <h3 className="text-base sm:text-lg font-bold text-[#0A2E52]">
            Finding your route to {shortName}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-md mx-auto leading-relaxed">
            Checking ferry stations and local transfers from{' '}
            {searchedOrigin || origin.trim()}.
          </p>

          {isSlowLookup && (
            <p className="text-xs font-medium text-amber-800 bg-amber-50/90 border border-amber-200/90 rounded-lg px-3 py-1.5 inline-block mt-2.5">
              Weak signal detected — still matching commuter transfers...
            </p>
          )}

          <div className="w-full max-w-xs mx-auto h-1.5 bg-slate-200/90 rounded-full overflow-hidden mt-5 mb-5">
            <div
              style={{ width: `${loadingProgress}%` }}
              className="h-full bg-[#0A2E52] rounded-full transition-all duration-700 ease-out"
            />
          </div>

          {/* 3-Step Skeleton Preview */}
          <div
            aria-hidden="true"
            className="max-w-lg mx-auto bg-white/80 rounded-xl border border-slate-200/70 p-4 mb-5 text-left space-y-3"
          >
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center gap-3">
                <SkeletonBlock className="w-6 h-6 rounded-full shrink-0" />
                <SkeletonBlock
                  className={`h-3.5 ${
                    step === 1 ? 'w-4/5' : step === 2 ? 'w-11/12' : 'w-3/5'
                  }`}
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCancelRequest}
            className="px-5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-600 shadow-2xs transition-colors cursor-pointer"
          >
            Cancel request
          </button>

          <p className="text-xs text-slate-500 mt-3.5">
            Your starting point and preferences will be kept.
          </p>
        </div>
      ) : isEmpty ? (
        <div
          role="status"
          aria-live="polite"
          className="bg-[#EEF5FC] rounded-xl px-6 py-9 text-center"
        >
          <h3 className="text-base sm:text-lg font-bold text-[#0A2E52]">
            No route available right now
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-md mx-auto leading-relaxed">
            We couldn&rsquo;t verify a route from{' '}
            {searchedOrigin || origin.trim()} to {shortName}. Try another
            starting point in Metro Manila or Rizal.
          </p>

          <button
            type="button"
            onClick={handleChangeStartingPoint}
            className="mt-5 px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-600 shadow-2xs transition-colors cursor-pointer"
          >
            Change starting point
          </button>

          <p className="text-xs text-slate-500 mt-3.5">
            Schedules and stops can change. Confirm travel details with station
            staff.
          </p>
        </div>
      ) : status !== 'success' || !generatedPlan ? (
        <div className="bg-[#EEF5FC] rounded-xl px-6 py-9 text-center">
          <h3 className="text-base sm:text-lg font-bold text-[#0A2E52]">
            Route &amp; Fare Estimator to {shortName}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5 mb-4 max-w-md mx-auto leading-relaxed">
            Enter a starting point above or select a popular hub to view a
            3-step transfer guide and fare estimate.
          </p>
          <ol className="text-xs text-slate-500 space-y-1">
            <li>1. Enter your starting point (e.g., MRT Shaw Crossing)</li>
            <li>2. Choose Pasig River Ferry or Jeepney / Tricycle</li>
            <li>3. Generate your 3-step commute &amp; fare estimate</li>
          </ol>
        </div>
      ) : (
        <div className="bg-[#F8FAFC] rounded-xl border border-slate-200/90 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2 pb-4 mb-4 border-b border-slate-200/80">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#EEF4F9] text-[11px] font-semibold text-[#1D5B96] mb-1.5">
                {generatedPlan.corridorBadge}
              </span>
              <h3 className="text-sm sm:text-base font-bold text-[#0A2E52]">
                {generatedPlan.bestMode}
              </h3>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[#0A2E52]">
                <Wallet className="w-3.5 h-3.5 text-[#1D5B96]" />
                {generatedPlan.fare}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {generatedPlan.duration}
              </span>
            </div>
          </div>

          <ol className="space-y-3.5 mb-5">
            {generatedPlan.steps.map((step, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#0A2E52] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {step}
                </p>
              </li>
            ))}
          </ol>

          <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between gap-3">
            <p className="text-[11px] text-slate-400">
              Grounded in MMDA Pasig Ferry &amp; Pasig Palengke / Crossing
              routes.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A2E52] hover:underline shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}