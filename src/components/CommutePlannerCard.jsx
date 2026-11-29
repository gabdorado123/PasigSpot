import { useState, useEffect } from 'react';
import {
  Ship,
  Bus,
  ChevronDown,
  Sparkles,
  Clock,
  Wallet,
  RotateCcw,
} from 'lucide-react';

const STARTING_POINTS = [
  'MRT Shaw Crossing',
  'Ortigas Center / SM Megamall',
  'Guadalupe Ferry Station (Makati)',
  'Escolta / Lawton Ferry Terminal (Manila)',
  'Pasig Palengke / Rotonda',
  'Cainta Junction / Taytay',
  'Cubao / Araneta City',
  'BGC / Market! Market!',
];

const FERRY_PREFERENCES = [
  'Ferry + local connection',
  'Fewer transfers',
  'Shorter walks',
];

const JEEPNEY_PREFERENCES = [
  'Direct jeepney + tricycle',
  'Fewer transfers',
  'Shorter walks',
];

function getShortSpotName(spot) {
  if (!spot?.name) return 'your destination';
  const parenMatch = spot.name.match(/\(([^)]+)\)/);
  return parenMatch ? parenMatch[1] : spot.name;
}

function buildCommutePlan({ spot, mode, origin, preference }) {
  const hasFerry = Number(spot?.is_ferry_accessible) === 1;
  const station =
    hasFerry && spot?.nearest_ferry_station
      ? spot.nearest_ferry_station
      : 'San Joaquin / Pinagbuhatan Ferry Station';
  const barangay = spot?.barangay || 'Pasig City';
  const destinationName = spot?.name || 'the destination';

  if (mode === 'ferry') {
    const boardingStation = origin.includes('Escolta')
      ? 'Escolta Ferry Terminal'
      : origin.includes('Guadalupe')
      ? 'Guadalupe Ferry Station'
      : 'Guadalupe or Pinagbuhatan Ferry Station';

    const lastMileStep =
      preference === 'Shorter walks'
        ? `From ${station}, take a tricycle directly to the entrance gate of ${destinationName} in Brgy. ${barangay} (minimal walking).`
        : preference === 'Fewer transfers'
        ? `From ${station}, take a single Pasig Palengke / Brgy. ${barangay} jeepney ride and alight right outside ${destinationName}.`
        : `Exit ${station} and connect via a short local tricycle or barangay jeepney ride to ${destinationName} (Brgy. ${barangay}).`;

    return {
      title: `Pasig River Ferry → ${station}`,
      fare: 'Free Ferry + ₱13–₱15',
      duration: preference === 'Fewer transfers' ? '~35 mins' : '~30 mins',
      steps: [
        `From ${origin}, head to ${boardingStation} and present a valid ID for a free MMDA Pasig River Ferry ticket (7:00 AM – 5:30 PM, Mon–Sat).`,
        `Board the ferry bound for Pasig and disembark at ${station}.`,
        lastMileStep,
      ],
    };
  }

  // Jeepney / Tricycle Mode
  const hub = origin.includes('Shaw')
    ? 'Pasig Palengke jeepney terminal near MRT Shaw Crossing'
    : origin.includes('Ortigas')
    ? 'UV Express / Pasig-bound jeepney stop along Shaw Blvd or Ortigas Ave'
    : origin.includes('Cainta') || origin.includes('Taytay')
    ? 'Ortigas Ave Ext. / Junction jeepney stop bound for Pasig Palengke'
    : `${origin} transport terminal bound for Pasig Palengke / Rotonda`;

  const lastMileJeep =
    preference === 'Shorter walks'
      ? `Alight at the nearest corner in Brgy. ${barangay} and hop on a green/blue neighborhood tricycle straight to the ${destinationName} gate (₱15).`
      : preference === 'Fewer transfers'
      ? `Stay on the main jeepney route passing Brgy. ${barangay} and ask the driver to drop you off at the nearest stop to ${destinationName}.`
      : `Alight near Brgy. ${barangay} landmark crossing and take a quick tricycle or 3-minute walk to ${destinationName}.`;

  return {
    title: `Jeepney & Local Tricycle via Brgy. ${barangay}`,
    fare: preference === 'Fewer transfers' ? 'Est. ₱15–₱20' : 'Est. ₱28–₱30',
    duration: preference === 'Shorter walks' ? '~25 mins' : '~30 mins',
    steps: [
      `Head to the ${hub}.`,
      `Ride a jeepney heading toward Pasig Palengke / Brgy. ${barangay} (₱13–₱15).`,
      lastMileJeep,
    ],
  };
}

export default function CommutePlannerCard({ spot }) {
  const [mode, setMode] = useState('ferry');
  const [origin, setOrigin] = useState('');
  const [preference, setPreference] = useState(FERRY_PREFERENCES[0]);
  const [generatedPlan, setGeneratedPlan] = useState(null);

  const preferences =
    mode === 'ferry' ? FERRY_PREFERENCES : JEEPNEY_PREFERENCES;

  // Reset planner cleanly when switching between different spots
  useEffect(() => {
    setMode('ferry');
    setOrigin('');
    setPreference(FERRY_PREFERENCES[0]);
    setGeneratedPlan(null);
  }, [spot?.spot_id]);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    const nextPrefs =
      nextMode === 'ferry' ? FERRY_PREFERENCES : JEEPNEY_PREFERENCES;
    setPreference(nextPrefs[0]);
    setGeneratedPlan(null);
  };

  const handleGenerate = (e) => {
    e.preventDefault();
    if (!origin) return;

    const plan = buildCommutePlan({
      spot,
      mode,
      origin,
      preference,
    });
    setGeneratedPlan(plan);
  };

  const shortName = getShortSpotName(spot);

  return (
    <aside className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-xs">
      {/* Header */}
      <h2 className="text-xl font-bold text-[#0A2E52] tracking-tight">
        Your commute, made simpler
      </h2>
      <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-5">
        Tell us where you&rsquo;re starting. Find a route that works for you.
      </p>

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
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm transition-colors cursor-pointer ${
            mode === 'ferry'
              ? 'bg-[#EEF4F9] text-[#0A2E52] font-semibold'
              : 'text-slate-600 hover:text-[#0A2E52] hover:bg-slate-50 font-medium'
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
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm transition-colors cursor-pointer ${
            mode === 'jeepney'
              ? 'bg-[#EEF4F9] text-[#0A2E52] font-semibold'
              : 'text-slate-600 hover:text-[#0A2E52] hover:bg-slate-50 font-medium'
          }`}
        >
          <Bus className="w-4 h-4 shrink-0" />
          <span>Jeepney / Tricycle</span>
        </button>
      </div>

      {/* Form Controls */}
      <form onSubmit={handleGenerate}>
        {/* Starting Point Select */}
        <div className="mb-5">
          <label
            htmlFor="commute-starting-point"
            className="block text-xs font-bold text-[#0A2E52] mb-2"
          >
            Starting point
          </label>
          <div className="relative">
            <select
              id="commute-starting-point"
              value={origin}
              onChange={(e) => {
                setOrigin(e.target.value);
                setGeneratedPlan(null);
              }}
              className="w-full appearance-none bg-white border border-slate-300 rounded-xl pl-4 pr-10 py-3 text-sm text-slate-700 focus:outline-none focus:border-[#0A2E52] focus:ring-2 focus:ring-[#0A2E52]/10 cursor-pointer"
            >
              <option value="">Choose your starting point</option>
              {STARTING_POINTS.map((point) => (
                <option key={point} value={point}>
                  {point}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Commute Preference Pills */}
        <div className="mb-6">
          <p className="text-xs font-bold text-[#0A2E52] mb-2">
            Commute preference
          </p>
          <div className="flex flex-wrap gap-2">
            {preferences.map((pref) => {
              const active = preference === pref;
              return (
                <button
                  key={pref}
                  type="button"
                  onClick={() => {
                    setPreference(pref);
                    setGeneratedPlan(null);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EEF5FC] border border-[#C6DCF2] text-[#0A2E52] font-semibold'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium'
                  }`}
                >
                  {pref}
                </button>
              );
            })}
          </div>
        </div>

        {/* Generate CTA Button */}
        <button
          type="submit"
          disabled={!origin}
          className={`w-full py-3.5 px-5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
            origin
              ? 'bg-[#0A2E52] hover:bg-[#07213C] text-white shadow-xs cursor-pointer'
              : 'bg-[#8FA3B8] text-white cursor-not-allowed'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Generate my commute</span>
        </button>
      </form>

      {/* Divider */}
      <div className="border-t border-slate-100 my-6" />

      {/* Output Area: Guided Placeholder vs. Generated Route */}
      {!generatedPlan ? (
        <div className="bg-[#EEF5FC] rounded-2xl px-6 py-11 text-center">
          <h3 className="text-base sm:text-lg font-bold text-[#0A2E52]">
            Let&rsquo;s plan your way to {shortName}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 mb-5 max-w-sm mx-auto leading-relaxed">
            Choose a starting point above, then select your commute preference.
            Your route will appear here.
          </p>
          <ol className="text-xs text-slate-500 space-y-1">
            <li>1. Set your starting point</li>
            <li>2. Choose ferry or jeepney / tricycle</li>
            <li>3. Generate your commute</li>
          </ol>
        </div>
      ) : (
        <div className="bg-[#F8FAFC] rounded-2xl border border-slate-200/90 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2 pb-4 mb-4 border-b border-slate-200/80">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#EEF4F9] text-[11px] font-semibold text-[#1D5B96] mb-1.5">
                {preference}
              </span>
              <h3 className="text-sm sm:text-base font-bold text-[#0A2E52]">
                {generatedPlan.title}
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
              Fares and travel times are estimates—confirm before boarding.
            </p>
            <button
              type="button"
              onClick={() => setGeneratedPlan(null)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A2E52] hover:underline shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}