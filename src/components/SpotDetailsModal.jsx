import { useState, useEffect } from 'react';
import {
  X,
  Bookmark,
  Ship,
  Bus,
  Clock,
  Ticket,
  MapPin,
  CheckCircle2,
  ArrowRight,
  Loader2,
} from 'lucide-react';


const QUICK_ORIGINS = ['MRT Shaw Crossing', 'RTU Boni', 'Taytay / Cainta'];

function buildSimulatedAiRoute(spot, origin) {
  const cleanOrigin = origin.trim();
  const lower = cleanOrigin.toLowerCase();

  if (lower.includes('shaw')) {
    return {
      mode: 'Jeepney via Shaw Blvd',
      fare: '₱15',
      duration: '~25 mins',
      steps: [
        `Head to the Pasig Palengke jeepney terminal near ${cleanOrigin}.`,
        `Ride a Pasig Palengke jeepney along Shaw Boulevard (₱15).`,
        `Alight near ${spot.address.split(',')[0]} and walk to ${spot.name}.`,
      ],
    };
  }

  if (lower.includes('rtu') || lower.includes('boni')) {
    return {
      mode: 'Jeepney via Boni / Shaw',
      fare: '₱28 total',
      duration: '~30 mins',
      steps: [
        `From RTU Boni / Mandaluyong, ride a jeepney bound for MRT Shaw Crossing (₱13).`,
        `Transfer to a Pasig Palengke jeepney along Shaw Boulevard (₱15).`,
        `Drop off at ${spot.address.split(',')[0]} in Brgy. ${spot.barangay}.`,
      ],
    };
  }

  if (lower.includes('taytay') || lower.includes('cainta')) {
    return {
      mode: 'Jeepney via Ortigas Ave. Ext.',
      fare: '₱20–₱33',
      duration: '~35 mins',
      steps: [
        `From ${cleanOrigin}, board a Pasig Palengke / Crossing jeepney via Ortigas Ave. Ext.`,
        spot.is_ferry_accessible
          ? `Alight at Rosario / Jennys and transfer to a Pasig Palengke jeepney toward Brgy. ${spot.barangay} (₱13).`
          : `Alight near Capitol Commons / Shaw Blvd and take a tricycle into Brgy. ${spot.barangay} (₱20).`,
        `Walk 2–3 minutes to the main entrance of ${spot.name}.`,
      ],
    };
  }

  return {
    mode: spot.is_ferry_accessible
      ? `Pasig River Ferry (${spot.nearest_ferry_station})`
      : 'Jeepney + Tricycle via Shaw Blvd',
    fare: spot.is_ferry_accessible ? 'Free Ferry + ₱13' : '₱15–₱25',
    duration: '~30 mins',
    steps: [
      `From ${cleanOrigin}, head to the nearest MRT-3 Shaw Blvd or Pasig River Ferry terminal.`,
      spot.is_ferry_accessible
        ? `Take the free MMDA Ferry to ${spot.nearest_ferry_station} (Mon–Sat, 7AM–5:30PM) or a Pasig Palengke jeepney (₱15).`
        : `Board a Pasig Palengke jeepney along Shaw Boulevard and alight near Brgy. ${spot.barangay}.`,
      `Follow local street signage to ${spot.address}.`,
    ],
  };
}

export default function SpotDetailsModal({ spot, isSaved, onToggleSave, onClose }) {
  const [originInput, setOriginInput] = useState('MRT Shaw Crossing');
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [routePlan, setRoutePlan] = useState(() =>
    spot ? buildSimulatedAiRoute(spot, 'MRT Shaw Crossing') : null
  );

  useEffect(() => {
    if (!spot) return;
    setOriginInput('MRT Shaw Crossing');
    setRoutePlan(buildSimulatedAiRoute(spot, 'MRT Shaw Crossing'));
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [spot, onClose]);

  if (!spot) return null;

  const isOpen = spot.status === 'Open';
  const hasFerry = Number(spot.is_ferry_accessible) === 1;

  const handleGenerateRoute = async (customOrigin) => {
    const queryOrigin = (customOrigin ?? originInput).trim();
    if (!queryOrigin) return;

    setOriginInput(queryOrigin);
    setIsLoadingAi(true);
    await new Promise((r) => setTimeout(r, 300));
    setRoutePlan(buildSimulatedAiRoute(spot, queryOrigin));
    setIsLoadingAi(false);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] overflow-y-auto flex items-start justify-center p-4 sm:py-10"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spot-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden my-auto"
      >
        {/* Hero Image with Clean Scrim & Inside-Aligned Badges (No Overlap) */}
        <div className="relative h-56 sm:h-68 bg-slate-100">
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/10 to-transparent" />

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/95 text-slate-700 hover:text-slate-950 hover:bg-white flex items-center justify-center shadow-sm transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Bottom-Left Badges Inside Image */}
          <div className="absolute bottom-4 left-6 sm:left-8 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/95 text-slate-800 shadow-2xs">
              {spot.category}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium shadow-2xs ${
                isOpen
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-red-50 text-red-700'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isOpen ? 'bg-emerald-500' : 'bg-red-500'
                }`}
              />
              {spot.status}
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="px-6 sm:px-8 py-6 sm:py-7">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6">
            <div>
              <h2
                id="spot-modal-title"
                className="text-2xl font-bold text-[#0A2E52] tracking-tight"
              >
                {spot.name}
              </h2>
              <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 mt-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {spot.address}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onToggleSave(spot.spot_id)}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors shrink-0 cursor-pointer ${
                isSaved
                  ? 'bg-amber-500 text-white hover:bg-amber-600'
                  : 'bg-[#0A2E52] text-white hover:bg-[#07213C]'
              }`}
            >
              <Bookmark
                className="w-4 h-4"
                fill={isSaved ? 'currentColor' : 'none'}
              />
              {isSaved ? 'Saved to Shortlist' : 'Save Spot'}
            </button>
          </div>

          {/* Flat Hairline Metadata Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-y border-slate-200 py-3.5 mb-6">
            <div className="pb-3 sm:pb-0 sm:pr-4 flex items-start gap-2.5">
              <Ticket className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                  Entrance Fee
                </p>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-0.5">
                  {spot.entrance_fee_label || 'Free'}
                </p>
              </div>
            </div>

            <div className="py-3 sm:py-0 sm:px-4 flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                  Operating Hours
                </p>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-0.5">
                  {spot.operating_hours}
                </p>
              </div>
            </div>

            <div className="pt-3 sm:pt-0 sm:pl-4 flex items-start gap-2.5">
              <Ship className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                  Nearest Ferry
                </p>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-0.5">
                  {hasFerry ? spot.nearest_ferry_station : 'Not Ferry-Accessible'}
                </p>
              </div>
            </div>
          </div>

          {/* Editorial Description */}
          <div className="mb-7">
            <h3 className="text-sm font-bold text-slate-900 mb-1.5">
              {spot.tagline || `About ${spot.name}`}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {spot.description}
            </p>
          </div>

          {/* Commute Section — Flat 2-Column Layout (Zero Nested Boxes) */}
          <div className="border-t border-slate-200 pt-6 mb-7">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="text-base font-bold text-[#0A2E52]">
                Paano Pumunta (Sakay &amp; Ferry Guide)
              </h3>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified route
              </span>
            </div>

            <div
              className={`grid grid-cols-1 ${
                hasFerry && spot.ferry_guide ? 'sm:grid-cols-2' : ''
              } gap-5`}
            >
              {hasFerry && spot.ferry_guide && (
                <div className="pl-3.5 border-l-2 border-sky-500">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A2E52] mb-1">
                    <Ship className="w-3.5 h-3.5 text-sky-600" />
                    Pasig River Ferry
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {spot.ferry_guide}
                  </p>
                </div>
              )}

              {spot.jeepney_guide && (
                <div className="pl-3.5 border-l-2 border-slate-300">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A2E52] mb-1">
                    <Bus className="w-3.5 h-3.5 text-slate-500" />
                    Jeepney / Street Route
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {spot.jeepney_guide}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Single Subtle Surface for Custom Origin Route Planner */}
          <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
              <h4 className="text-sm font-bold text-[#0A2E52]">
                Plan Your Sakay From Any Starting Point
              </h4>
              <span className="text-[11px] text-slate-400">
                AI-assisted commuter directions
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleGenerateRoute();
              }}
              className="flex flex-col sm:flex-row gap-2 mb-2.5"
            >
              <input
                type="text"
                value={originInput}
                onChange={(e) => setOriginInput(e.target.value)}
                placeholder="Enter starting point (e.g., MRT Shaw Crossing)"
                className="flex-1 px-3.5 py-2 text-xs sm:text-sm text-slate-800 bg-white border border-slate-300 rounded-lg placeholder-slate-400 focus:outline-none focus:border-[#0A2E52]"
              />
              <button
                type="submit"
                disabled={isLoadingAi}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#0A2E52] text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-[#07213C] disabled:opacity-60 transition-colors shrink-0 cursor-pointer"
              >
                {isLoadingAi ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Get Directions <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Origin Chips */}
            <div className="flex flex-wrap items-center gap-1.5 mb-5">
              <span className="text-[11px] text-slate-400 mr-1">Popular:</span>
              {QUICK_ORIGINS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleGenerateRoute(chip)}
                  className={`px-2.5 py-1 rounded-md text-[11px] transition-colors cursor-pointer ${
                    originInput === chip
                      ? 'bg-[#0A2E52] text-white font-medium'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Clean Vertical Route Timeline (No Nested Boxes) */}
            {routePlan && (
              <div className="pt-4 border-t border-slate-200/80">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                  <p className="text-xs sm:text-sm font-bold text-[#0A2E52]">
                    {routePlan.mode}
                  </p>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 font-semibold text-slate-700">
                      Est. {routePlan.fare}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                      {routePlan.duration}
                    </span>
                  </div>
                </div>

                <ol className="relative border-l border-slate-300 ml-2.5 space-y-3">
                  {routePlan.steps.map((stepText, idx) => (
                    <li key={idx} className="pl-5 relative">
                      <span className="absolute -left-[9px] top-0.5 w-4 h-4 rounded-full bg-[#0A2E52] text-white text-[10px] font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {stepText}
                      </p>
                    </li>
                  ))}
                </ol>

                <p className="text-[11px] text-slate-400 mt-3.5">
                  Fares and travel times are estimates—verify with local
                  dispatchers before boarding.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}