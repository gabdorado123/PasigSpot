import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Ship,
  Clock,
  IdCard,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Info,
  Navigation,
} from 'lucide-react';
import { usePasigSpots } from '../data/pasigSpotsStore';

const FERRY_TERMINALS = [
  {
    id: 'pinagbuhatan',
    name: 'Pinagbuhatan Station',
    city: 'Pasig City',
    isPasig: true,
    barangay: 'Brgy. Pinagbuhatan',
    address: 'Esguerra St. cor. Urbano Velasco Ave., Pinagbuhatan, Pasig',
    hours: '7:00 AM – 5:00 PM (Mon–Sat)',
    stationKeywords: ['pinagbuhatan'],
    transferNote:
      'Eastern terminus of the MMDA Pasig River Ferry Service; tricycle and jeepney links toward Pasig Palengke.',
  },
  {
    id: 'kalawaan',
    name: 'Kalawaan Station',
    city: 'Pasig City',
    isPasig: true,
    barangay: 'Brgy. Kalawaan',
    address: 'M. Jimenez St., Kalawaan, Pasig City',
    hours: '7:00 AM – 5:15 PM (Mon–Sat)',
    stationKeywords: ['kalawaan'],
    transferNote:
      'Convenient riverside boarding point for southern Pasig barangays and local tricycle routes.',
  },
  {
    id: 'san-joaquin',
    name: 'San Joaquin Station',
    city: 'Pasig City',
    isPasig: true,
    barangay: 'Brgy. San Joaquin',
    address: 'M. Concepcion Ave., San Joaquin, Pasig City',
    hours: '7:00 AM – 5:30 PM (Mon–Sat)',
    stationKeywords: ['san joaquin'],
    transferNote:
      'Direct access to Pasig Poblacion heritage sites, Pasig Cathedral, and Pasig Palengke jeepney hub.',
  },
  {
    id: 'maybunga',
    name: 'Maybunga Station',
    city: 'Pasig City',
    isPasig: true,
    barangay: 'Brgy. Maybunga',
    address: 'Westbank Road, Floodway, Maybunga, Pasig City',
    hours: '7:00 AM – 5:30 PM (Mon–Sat)',
    stationKeywords: ['maybunga'],
    transferNote:
      'Nearest ferry terminal to Rainforest Adventure Experience (RAVE) and eastern Pasig parks.',
  },
  {
    id: 'guadalupe',
    name: 'Guadalupe Station',
    city: 'Makati City',
    isPasig: false,
    barangay: 'Brgy. Guadalupe Nuevo',
    address: 'J.P. Rizal Ext., Guadalupe, Makati (MRT-3 Transfer)',
    hours: '7:00 AM – 5:30 PM (Mon–Sat)',
    stationKeywords: ['guadalupe'],
    transferNote:
      'Key intermodal transfer hub connecting Pasig terminals to MRT-3 Guadalupe and EDSA Carousel.',
  },
  {
    id: 'escolta',
    name: 'Escolta / Lawton Stations',
    city: 'Manila',
    isPasig: false,
    barangay: 'Binondo & Ermita',
    address: 'Muelle del Banco Nacional / Plaza Mexico, Manila',
    hours: '7:00 AM – 5:30 PM (Mon–Sat)',
    stationKeywords: ['escolta', 'lawton'],
    transferNote:
      'Western downtown Manila terminals connecting Pasig commuters to Intramuros, Binondo, and LRT-1.',
  },
];

const DEFAULT_ADVISORY = {
  status: 'Operating', // 'Operating' | 'Limited Service' | 'Suspended'
  headline:
    'Normal ferry operations across all Pasig City terminals (Maybunga, San Joaquin, Kalawaan, and Pinagbuhatan).',
  updatedAt: 'Updated by Pasig City Tourism & MMDA Ferry Desk',
};

function readFerryAdvisory() {
  try {
    const raw = localStorage.getItem('pasigspot_ferry_advisory');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.headline) {
        return {
          status: parsed.status || 'Operating',
          headline: parsed.headline,
          updatedAt: parsed.updatedAt || DEFAULT_ADVISORY.updatedAt,
        };
      }
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_ADVISORY;
}

export default function FerryGuidePage() {
  const [filterMode, setFilterMode] = useState('pasig'); // 'pasig' | 'all'
  const [advisory, setAdvisory] = useState(() => readFerryAdvisory());
  const spots = usePasigSpots();

  useEffect(() => {
    const handleSync = () => setAdvisory(readFerryAdvisory());
    window.addEventListener('storage', handleSync);
    window.addEventListener('pasigspot:advisory-updated', handleSync);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('pasigspot:advisory-updated', handleSync);
    };
  }, []);

  const ferryAccessibleSpots = useMemo(
    () => spots.filter((spot) => Number(spot.is_ferry_accessible) === 1),
    [spots]
  );

  const displayedTerminals = useMemo(() => {
    if (filterMode === 'pasig') {
      return FERRY_TERMINALS.filter((t) => t.isPasig);
    }
    return FERRY_TERMINALS;
  }, [filterMode]);

  const isSuspended = advisory.status === 'Suspended';
  const isLimited = advisory.status === 'Limited Service';

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1D5B96] mb-2">
              <Ship className="w-4 h-4 text-[#1D5B96]" />
              <span>MMDA Commuter Transit</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0A2E52] tracking-tight">
              Pasig River Ferry Guide
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Traffic-free river stations, schedules, and free-ride boarding
              guidelines across Pasig City.
            </p>
          </div>

          <Link
            to="/explore"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
          >
            <span>Explore Ferry-Accessible Spots</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Live Service Advisory Banner */}
        <section
          aria-label="Ferry service status"
          className={`rounded-xl border p-5 sm:p-6 shadow-2xs ${
            isSuspended
              ? 'bg-red-50/80 border-red-200'
              : isLimited
              ? 'bg-amber-50/80 border-amber-200'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isSuspended
                    ? 'bg-red-100 text-red-700'
                    : isLimited
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-[#EEF4F9] text-[#0A2E52]'
                }`}
              >
                {isSuspended || isLimited ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm sm:text-base font-bold text-[#0A2E52]">
                    Service Advisory
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      isSuspended
                        ? 'bg-red-100 text-red-700'
                        : isLimited
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSuspended
                          ? 'bg-red-500'
                          : isLimited
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                    />
                    {advisory.status}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {advisory.headline}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  {advisory.updatedAt}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Facts Row: Fare Policy, Hours & Coverage */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <IdCard className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400">
                Fare &amp; Admission
              </p>
              <p className="text-base font-bold text-[#0A2E52] mt-0.5">
                Free Ride w/ Valid ID
              </p>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Present any government, school, or company ID at the terminal
                manifest desk before boarding.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400">
                Operating Schedule
              </p>
              <p className="text-base font-bold text-[#0A2E52] mt-0.5">
                7:00 AM – 5:30 PM
              </p>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Monday to Saturday (closed on Sundays and severe weather /
                water hyacinth advisories).
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#EEF4F9] text-[#1D5B96] flex items-center justify-center shrink-0">
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400">
                Pasig City Terminals
              </p>
              <p className="text-base font-bold text-[#0A2E52] mt-0.5">
                4 Active Stations
              </p>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Pinagbuhatan, Kalawaan, San Joaquin, and Maybunga linking to
                Makati &amp; Manila.
              </p>
            </div>
          </div>
        </section>

        {/* Commuter Boarding Tips (Before You Board) */}
        <section className="bg-white rounded-xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs">
          <div className="flex items-center gap-2 mb-3">
            <Info className="w-4 h-4 text-[#1D5B96]" />
            <h2 className="text-sm sm:text-base font-bold text-[#0A2E52]">
              Before You Board
            </h2>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
            <li className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
              <span className="font-semibold text-[#0A2E52] block mb-1">
                Arrive 15 minutes early
              </span>
              Boats depart on fixed hourly or 45-minute intervals and close
              boarding once passenger capacity is reached.
            </li>
            <li className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
              <span className="font-semibold text-[#0A2E52] block mb-1">
                Bring a physical or digital ID
              </span>
              All passengers must log their name, origin, destination, and ID
              number at the terminal entrance.
            </li>
            <li className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
              <span className="font-semibold text-[#0A2E52] block mb-1">
                Check weather advisories
              </span>
              Trips may pause temporarily during heavy rainfall, strong river
              currents, or thick water hyacinth drift.
            </li>
          </ul>
        </section>

        {/* Ferry Terminals & Nearby Spots Directory */}
        <section className="bg-white rounded-xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-[#0A2E52]">
                Ferry Terminals &amp; Connecting Hubs
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Select a terminal to view nearby PasigSpot destinations.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="inline-flex p-1 rounded-xl bg-[#F1F5F9] border border-slate-200/70 self-start">
              <button
                type="button"
                onClick={() => setFilterMode('pasig')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  filterMode === 'pasig'
                    ? 'bg-white text-[#0A2E52] shadow-2xs'
                    : 'text-slate-500 hover:text-[#0A2E52]'
                }`}
              >
                Pasig Terminals (4)
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  filterMode === 'all'
                    ? 'bg-white text-[#0A2E52] shadow-2xs'
                    : 'text-slate-500 hover:text-[#0A2E52]'
                }`}
              >
                All Key Stations (6)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayedTerminals.map((terminal) => {
              const matchingSpots = ferryAccessibleSpots.filter((spot) => {
                const stationText = (
                  spot.nearest_ferry_station || ''
                ).toLowerCase();
                return terminal.stationKeywords.some((kw) =>
                  stationText.includes(kw)
                );
              });

              return (
                <article
                  key={terminal.id}
                  className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider mb-1.5 ${
                            terminal.isPasig
                              ? 'bg-[#0A2E52] text-white'
                              : 'bg-slate-200/80 text-slate-700'
                          }`}
                        >
                          {terminal.city}
                        </span>
                        <h3 className="text-base font-bold text-[#0A2E52]">
                          {terminal.name}
                        </h3>
                      </div>

                      <span className="text-[11px] font-semibold text-[#1D5B96] bg-[#EEF4F9] px-2.5 py-1 rounded-lg shrink-0">
                        {terminal.barangay}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mt-2.5 flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#1D5B96] shrink-0 mt-0.5" />
                      <span>{terminal.address}</span>
                    </p>

                    <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{terminal.hours}</span>
                    </p>

                    <p className="text-xs text-slate-500 mt-2.5 leading-relaxed">
                      {terminal.transferNote}
                    </p>
                  </div>

                  {/* Nearby PasigSpot Destinations */}
                  <div className="pt-3.5 border-t border-slate-200/70">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                      Nearby Destinations
                    </p>
                    {matchingSpots.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {matchingSpots.map((spot) => {
                          const isOpen = spot.status === 'Open';
                          return (
                            <Link
                              key={spot.spot_id}
                              to={`/spots/${spot.spot_id}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#0A2E52] text-xs font-semibold text-[#0A2E52] transition-colors"
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                  isOpen ? 'bg-emerald-500' : 'bg-red-500'
                                }`}
                              />
                              <span>{spot.name}</span>
                              {!isOpen && (
                                <span className="text-[10px] font-medium text-red-600">
                                  (Closed)
                                </span>
                              )}
                              <ArrowRight className="w-3 h-3 text-[#1D5B96]" />
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">
                        {terminal.isPasig
                          ? 'Connects via local tricycle or jeepney to nearby barangays.'
                          : 'Transfer point for commuters coming from Makati & Manila.'}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}