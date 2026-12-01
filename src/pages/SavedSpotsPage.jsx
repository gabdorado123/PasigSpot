import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  MapPin,
  Ship,
  ArrowRight,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import SpotImage from '../components/SpotImage';
import ConfirmModal from '../components/ConfirmModal';
import {
  SpotCardSkeleton,
  SkeletonBlock,
  SlowConnectionNotice,
} from '../components/LoadingPrimitives';
import { usePasigSpotsQuery } from '../data/pasigSpotsStore';

function PasigCityscapeBanner() {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <img
        src="/pasig-cityscape-bg.png"
        alt=""
        aria-hidden="true"
        onError={() => setImgFailed(true)}
        className="w-full h-24 sm:h-32 lg:h-36 object-cover object-bottom pointer-events-none select-none block"
      />
    );
  }

  // Vector fallback matching Pasig-inspired cityscape artwork (Ortigas skyline + cable-stayed bridge)
  return (
    <svg
      viewBox="0 0 1440 160"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="w-full h-24 sm:h-32 lg:h-36 pointer-events-none select-none block"
    >
      <defs>
        <linearGradient id="pasigSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5FAFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#DCEBFA" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      <rect width="1440" height="160" fill="url(#pasigSky)" />

      {/* Subtle Sweeping Sky Highlight */}
      <path
        d="M0,130 Q260,85 520,125 T1040,0 L1440,0 L1440,160 L0,160 Z"
        fill="#E3F0FC"
        opacity="0.65"
      />

      {/* Distant Ortigas / Pasig High-Rise Towers */}
      <g fill="#C6DDF4" opacity="0.75">
        <rect x="372" y="68" width="34" height="72" rx="2" />
        <rect x="412" y="44" width="42" height="96" rx="2" />
        <rect x="462" y="76" width="32" height="64" rx="2" />
        <rect x="502" y="34" width="46" height="106" rx="2" />
        <rect x="556" y="54" width="38" height="86" rx="2" />
        <rect x="602" y="22" width="44" height="118" rx="2" />
        <rect x="654" y="42" width="40" height="98" rx="2" />
        <rect x="702" y="26" width="48" height="114" rx="2" />
        <rect x="758" y="48" width="42" height="92" rx="2" />
        <rect x="808" y="36" width="44" height="104" rx="2" />
        <rect x="860" y="60" width="36" height="80" rx="2" />
        <rect x="904" y="74" width="32" height="66" rx="2" />
        {/* Right-side buildings behind bridge */}
        <rect x="1285" y="42" width="34" height="98" rx="2" />
        <rect x="1325" y="28" width="38" height="112" rx="2" />
        <rect x="1370" y="56" width="32" height="84" rx="2" />
      </g>

      {/* Cable-Stayed Bridge (Right) */}
      <g stroke="#9EC2E6" fill="none">
        {/* Main Pylons */}
        <rect
          x="1144"
          y="10"
          width="10"
          height="135"
          fill="#9EC2E6"
          stroke="none"
        />
        <rect
          x="1402"
          y="14"
          width="10"
          height="131"
          fill="#9EC2E6"
          stroke="none"
        />

        {/* Fan Cables from Left Pylon */}
        <line x1="1149" y1="18" x2="1015" y2="114" strokeWidth="1.6" />
        <line x1="1149" y1="24" x2="1042" y2="114" strokeWidth="1.6" />
        <line x1="1149" y1="30" x2="1068" y2="114" strokeWidth="1.6" />
        <line x1="1149" y1="36" x2="1094" y2="114" strokeWidth="1.6" />
        <line x1="1149" y1="42" x2="1120" y2="114" strokeWidth="1.6" />

        <line x1="1149" y1="18" x2="1282" y2="114" strokeWidth="1.6" />
        <line x1="1149" y1="24" x2="1256" y2="114" strokeWidth="1.6" />
        <line x1="1149" y1="30" x2="1230" y2="114" strokeWidth="1.6" />
        <line x1="1149" y1="36" x2="1204" y2="114" strokeWidth="1.6" />
        <line x1="1149" y1="42" x2="1178" y2="114" strokeWidth="1.6" />

        {/* Fan Cables from Right Pylon */}
        <line x1="1407" y1="22" x2="1296" y2="114" strokeWidth="1.6" />
        <line x1="1407" y1="28" x2="1322" y2="114" strokeWidth="1.6" />
        <line x1="1407" y1="34" x2="1348" y2="114" strokeWidth="1.6" />
        <line x1="1407" y1="40" x2="1374" y2="114" strokeWidth="1.6" />

        {/* Horizontal Bridge Deck */}
        <rect
          x="990"
          y="112"
          width="450"
          height="7"
          fill="#9EC2E6"
          stroke="none"
        />
      </g>

      {/* Riverside Tree Canopy Silhouette */}
      <path
        fill="#B6D4F0"
        d="M0,160 L0,136 Q180,144 360,134 Q385,118 415,126 Q445,112 480,124 Q515,110 550,124 Q585,114 620,126 Q660,114 700,128 Q740,118 780,130 Q820,116 865,128 Q910,118 955,130 Q1000,116 1045,126 Q1090,112 1135,124 Q1180,112 1225,126 Q1270,116 1315,128 Q1375,118 1440,126 L1440,160 Z"
      />
    </svg>
  );
}

function EmptySavedIllustration() {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <img
        src="/empty-saved-illustration.png"
        alt="Explore and bookmark Pasig spots"
        onError={() => setImgFailed(true)}
        className="w-56 h-auto mx-auto mb-6 select-none"
      />
    );
  }

  return (
    <svg
      viewBox="0 0 320 220"
      className="w-56 h-auto mx-auto mb-6 select-none"
      aria-hidden="true"
    >
      <path
        d="M58 148 C34 112, 56 54, 114 42 C168 30, 224 22, 260 66 C292 104, 276 164, 226 176 C172 188, 86 188, 58 148 Z"
        fill="#EDF4FA"
      />
      <ellipse cx="160" cy="182" rx="112" ry="12" fill="#DCE9F5" />

      <g stroke="#0A2E52" strokeWidth="2.5" strokeLinejoin="round">
        <polygon points="74,90 130,78 130,168 74,180" fill="#FFFFFF" />
        <polygon points="130,78 188,92 188,182 130,168" fill="#F4F9FD" />
        <polygon points="188,92 238,76 238,166 188,182" fill="#F0FAF5" />
      </g>

      <rect x="88" y="102" width="22" height="18" rx="2" fill="#B7E4D4" />
      <rect x="146" y="138" width="26" height="22" rx="2" fill="#B7E4D4" />
      <path
        d="M132 114 L186 126 M152 86 L152 170 M190 136 L236 120"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
      />

      <path
        d="M204 86 L224 80 L224 134 L214 124 L204 134 Z"
        fill="#FCD34D"
        stroke="#0A2E52"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <line
        x1="210"
        y1="91"
        x2="210"
        y2="116"
        stroke="#FFFBEB"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      <g>
        <ellipse cx="52" cy="175" rx="14" ry="4" fill="#DCE9F5" />
        <path
          d="M52 152 C38 152, 36 124, 52 124 C68 124, 66 152, 52 152 Z"
          fill="#B7E4D4"
          stroke="#0A2E52"
          strokeWidth="2.2"
        />
        <line x1="52" y1="142" x2="52" y2="174" stroke="#0A2E52" strokeWidth="2.2" />
        <line x1="52" y1="148" x2="46" y2="142" stroke="#0A2E52" strokeWidth="2" />
      </g>

      <g>
        <ellipse cx="268" cy="175" rx="14" ry="4" fill="#DCE9F5" />
        <path
          d="M268 154 C255 154, 253 128, 268 128 C283 128, 281 154, 268 154 Z"
          fill="#B7E4D4"
          stroke="#0A2E52"
          strokeWidth="2.2"
        />
        <line x1="268" y1="144" x2="268" y2="174" stroke="#0A2E52" strokeWidth="2.2" />
        <line x1="268" y1="149" x2="274" y2="143" stroke="#0A2E52" strokeWidth="2" />
      </g>

      <ellipse cx="160" cy="128" rx="14" ry="4" fill="#DCE9F5" />
      <path
        d="M160 44 C140 44, 126 59, 126 78 C126 102, 160 126, 160 126 C160 126, 194 102, 194 78 C194 59, 180 44, 160 44 Z"
        fill="#0284C7"
        stroke="#0A2E52"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle
        cx="160"
        cy="77"
        r="12"
        fill="#FFFFFF"
        stroke="#0A2E52"
        strokeWidth="2.5"
      />
      <path
        d="M139 67 A22 22 0 0 1 156 54"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function SavedSpotsPage({
  savedIds = [],
  onToggleSave,
  onClearAll,
}) {
  const [showClearModal, setShowClearModal] = useState(false);
  const { spots, isLoading, isSlowConnection, reload } = usePasigSpotsQuery();

  const savedSpots = spots.filter((spot) => savedIds.includes(spot.spot_id));

  const openFerryCount = savedSpots.filter(
    (spot) => Number(spot.is_ferry_accessible) === 1 && spot.status === 'Open'
  ).length;

  const totalEntranceFees = savedSpots.reduce(
    (sum, spot) => sum + Number(spot.entrance_fee || 0),
    0
  );

  const skeletonCount = Math.min(Math.max(savedIds.length, 1), 3);

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] pb-16">
      {/* Civic Hero Header with Pasig Cityscape Background */}
      <section className="relative w-full bg-gradient-to-b from-[#F4F9FE] via-[#EEF5FC] to-[#E6F0FA] border-b border-slate-200/80 pt-8 sm:pt-10 overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          {/* Title & Right Summary Card Row */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-2">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-[#0A2E52] tracking-tight">
                My Saved Spots
              </h1>
              <p className="text-sm sm:text-base text-slate-500 mt-1.5">
                Your personal Pasig City shortlist.
              </p>
              <div className="w-11 h-1 bg-[#0A2E52] rounded-full mt-4" />
            </div>

            {/* 3-Metric Summary Card */}
            <div className="bg-white/95 backdrop-blur-xs rounded-xl border border-white shadow-sm px-6 py-5 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x divide-slate-100 lg:min-w-[580px]">
              {/* Metric 1: Saved Destinations */}
              <div className="sm:pr-6 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#EEF4F9] text-[#2B6CB0] flex items-center justify-center shrink-0 mt-0.5">
                  <Bookmark className="w-4 h-4 fill-current" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Saved Destinations
                  </p>
                  {isLoading ? (
                    <SkeletonBlock className="h-7 w-10 mt-1" />
                  ) : (
                    <p className="text-2xl font-bold text-[#0A2E52] leading-tight mt-0.5">
                      {savedSpots.length}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Places on your list
                  </p>
                </div>
              </div>

              {/* Metric 2: Ferry-Accessible */}
              <div className="sm:px-6 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#EEF4F9] text-[#2B6CB0] flex items-center justify-center shrink-0 mt-0.5">
                  <Ship className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Ferry-Accessible
                  </p>
                  {isLoading ? (
                    <SkeletonBlock className="h-7 w-10 mt-1" />
                  ) : (
                    <p className="text-2xl font-bold text-[#0A2E52] leading-tight mt-0.5">
                      {openFerryCount}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Open destinations
                  </p>
                </div>
              </div>

              {/* Metric 3: Est. Total Entrance Fees */}
              <div className="sm:pl-6 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#EEF4F9] text-[#2B6CB0] flex items-center justify-center shrink-0 mt-0.5 font-bold text-sm">
                  ₱
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Est. Total Entrance Fees
                  </p>
                  {isLoading ? (
                    <SkeletonBlock className="h-7 w-20 mt-1" />
                  ) : (
                    <div className="flex items-center gap-2 mt-0.5">
                      <p className="text-2xl font-bold text-[#0A2E52] leading-tight">
                        ₱{totalEntranceFees.toFixed(2)}
                      </p>
                      {savedSpots.length > 0 && totalEntranceFees === 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-[#EEF4F9] text-[10px] font-semibold text-[#2B6CB0] whitespace-nowrap">
                          All Free
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Pasig Cityscape & Cable-Stayed Bridge Artwork */}
        <div className="w-full -mt-2 sm:-mt-4">
          <PasigCityscapeBanner />
        </div>
      </section>

      {/* Main Shortlist Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10">
        {isSlowConnection && <SlowConnectionNotice onRetry={reload} />}

        {isLoading && savedIds.length > 0 ? (
          <div
            aria-busy="true"
            aria-label="Loading saved spots"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-start"
          >
            {Array.from({ length: skeletonCount }).map((_, idx) => (
              <SpotCardSkeleton key={idx} />
            ))}
          </div>
        ) : savedSpots.length > 0 ? (
          <>
            {/* Right-Aligned Action Links Above Grid */}
            <div className="flex flex-wrap items-center justify-end gap-4 mb-5">
              {savedSpots.length > 1 && onClearAll && (
                <button
                  type="button"
                  onClick={() => setShowClearModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:border-slate-300 text-xs sm:text-sm font-medium text-slate-600 hover:text-[#0A2E52] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear shortlist</span>
                </button>
              )}

              <Link
                to="/explore"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0A2E52] hover:underline"
              >
                Explore more spots <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 3-Column Card Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-start">
              {savedSpots.map((spot) => {
                const isOpen = spot.status === 'Open';
                const hasFerry = Number(spot.is_ferry_accessible) === 1;

                return (
                  <article
                    key={spot.spot_id}
                    className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                  >
                    {/* Card Cover Image */}
                    <div className="relative h-52 w-full bg-slate-100 overflow-hidden">
                      <Link
                        to={`/spots/${spot.spot_id}`}
                        className="block w-full h-full"
                      >
                        <SpotImage
                          spot={spot}
                          theme={spot.gallery?.[0]?.theme || 'park'}
                          className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-[1.03]"
                        />
                      </Link>

                      <span
                        className={`absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/95 shadow-2xs ${
                          spot.status === 'Open'
                            ? 'text-emerald-700'
                            : 'text-red-600'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            spot.status === 'Open'
                              ? 'bg-emerald-500'
                              : 'bg-red-500'
                          }`}
                        />
                        {spot.status}
                      </span>
                    </div>

                    {/* Card Details Body */}
                    <div className="p-6 flex-1 flex flex-col">
                      <p className="text-xs font-medium text-slate-400 mb-1">
                        {spot.category}
                      </p>

                      <Link
                        to={`/spots/${spot.spot_id}`}
                        className="text-xl font-bold text-[#0A2E52] leading-snug line-clamp-1 mb-3.5 hover:underline"
                        title={spot.name}
                      >
                        {spot.name}
                      </Link>

                      <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-3.5">
                        <MapPin className="w-4 h-4 text-[#335C81] shrink-0" />
                        <span className="truncate">
                          Brgy. {spot.barangay}, Pasig City
                        </span>
                      </div>

                      <div className="flex items-start gap-2.5 mb-5">
                        <Ship className="w-4 h-4 text-[#335C81] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-[11px] text-slate-400 leading-tight">
                            Nearest Ferry Station
                          </p>
                          <p className="text-xs sm:text-sm font-medium text-slate-600 truncate mt-0.5">
                            {hasFerry
                              ? spot.nearest_ferry_station
                              : 'Jeepney / Tricycle Route'}
                          </p>
                        </div>
                      </div>

                      <div className="mb-5">
                        <p className="text-[11px] text-slate-400 leading-tight mb-1">
                          Entrance Fee
                        </p>
                        <p className="text-lg font-bold text-[#0A2E52]">
                          {Number(spot.entrance_fee) === 0
                            ? 'Free'
                            : spot.entrance_fee_label ||
                              `₱${Number(spot.entrance_fee).toFixed(2)}`}
                        </p>
                      </div>

                      {/* Side-by-Side Primary CTA & Trash Remove Button */}
                      <div className="mt-auto flex items-center gap-3">
                        <Link
                          to={`/spots/${spot.spot_id}`}
                          className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                            isOpen
                              ? 'bg-[#0A2E52] hover:bg-[#07213C] text-white'
                              : 'bg-slate-200/80 hover:bg-slate-300/80 text-slate-700'
                          }`}
                        >
                          View Details <ArrowRight className="w-4 h-4" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => onToggleSave(spot.spot_id)}
                          className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-500 hover:text-red-600 hover:bg-red-50/70 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>

                    {/* Soft Rose Closure Notice Footer (When Spot is Closed) */}
                    {!isOpen && (
                      <div className="bg-[#FEF2F2] border-t border-red-100 px-6 py-3.5 flex items-start gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-bold text-red-600">
                            Temporarily Closed
                          </p>
                          <p className="text-[11px] text-red-500/90 mt-0.5">
                            Check for reopening updates before visiting.
                          </p>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          /* Centered Empty State */
          <div className="py-12 sm:py-16 text-center max-w-md mx-auto">
            <EmptySavedIllustration />

            <h2 className="text-2xl font-bold text-[#0A2E52] mb-2">
              No saved spots yet
            </h2>
            <p className="text-sm text-slate-500 mb-7">
              Explore Pasig destinations and bookmark places you want to visit
            </p>

            <Link
              to="/explore"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#0A2E52] text-white text-sm font-semibold hover:bg-[#07213C] transition-colors"
            >
              Browse Pasig Spots
            </Link>
          </div>
        )}
      </main>

      {/* Clear All Saved Spots Prompt */}
      <ConfirmModal
        isOpen={showClearModal}
        title="Clear your entire shortlist?"
        description={`All ${savedSpots.length} saved destinations will be removed from your shortlist. You can save them again anytime.`}
        confirmLabel="Clear all"
        cancelLabel="Cancel"
        onConfirm={() => {
          onClearAll?.();
          setShowClearModal(false);
        }}
        onCancel={() => setShowClearModal(false)}
      />
    </div>
  );
}