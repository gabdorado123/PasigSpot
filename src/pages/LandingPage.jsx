import { Link } from 'react-router-dom';
import {
  Compass,
  Ship,
  Bookmark,
  Trees,
  Landmark,
  Utensils,
  Church,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import SpotImage from '../components/SpotImage';
import PasigCityscapeBanner from '../components/PasigCityscapeBanner';
import {
  SpotCardSkeleton,
  SkeletonBlock,
  SlowConnectionNotice,
  Spinner,
} from '../components/LoadingPrimitives';
import {
  usePasigSpotsQuery,
  useFerryAdvisory,
} from '../data/pasigSpotsStore';

const CATEGORY_CARDS = [
  {
    name: 'Nature & Parks',
    subtitle: 'Riverside trails & green spaces',
    icon: Trees,
  },
  {
    name: 'Heritage & Culture',
    subtitle: 'Ancestral homes & city museums',
    icon: Landmark,
  },
  {
    name: 'Food & Lifestyle',
    subtitle: 'Neighborhood eats & hangout hubs',
    icon: Utensils,
  },
  {
    name: 'Religious',
    subtitle: 'Historic parishes & chapels',
    icon: Church,
  },
];

const VISIT_STEPS = [
  {
    step: 'Step 1',
    title: 'Choose a destination',
    description:
      'Filter Pasig landmarks by category, barangay, entrance fee, or ferry accessibility.',
  },
  {
    step: 'Step 2',
    title: 'Check Paano Pumunta directions',
    description:
      'Review nearest MMDA ferry stations, jeepney routes, and estimated fares before leaving.',
  },
  {
    step: 'Step 3',
    title: 'Save your shortlist',
    description:
      'Bookmark places you want to visit and check total entrance fees in one list.',
  },
];

export default function LandingPage({ explorePath = '/explore' }) {
  const { spots, isLoading, isSlowConnection, reload } = usePasigSpotsQuery();
  const ferryAdvisory = useFerryAdvisory();

  const heroSpot =
    spots.find((s) => s.name.includes('Pasig City Museum')) ||
    spots[1] ||
    spots[0];

  const featuredSpots = spots.slice(0, 3);
  const ferrySpot =
    spots.find((s) => s.nearest_ferry_station) || spots[0];

  return (
    <div className="min-h-screen w-full bg-[#F6F8FB] text-slate-900">
      {/* ==================== 1. HERO SECTION + PASIG CITYSCAPE ==================== */}
      <section className="relative w-full bg-gradient-to-b from-[#F4F9FE] via-[#EEF5FC] to-[#E6F0FA] border-b border-slate-200/80 py-14 sm:py-16 lg:py-22 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 z-0 pointer-events-none">
          <PasigCityscapeBanner />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          {isSlowConnection && <SlowConnectionNotice onRetry={reload} />}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Column */}
            <div className="lg:col-span-6">
              <h1 className="text-4xl sm:text-5xl lg:text-[50px] font-bold text-[#0A2E52] tracking-tight leading-[1.12] mb-5">
                Explore Pasig City,
                <br />
                with clear commute routes.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                Browse parks, heritage houses, parishes, and local food hubs—complete
                with operating hours, entrance fees, and step-by-step ferry or
                jeepney directions.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={explorePath}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-sm font-semibold shadow-xs transition-colors"
                >
                  <span>Explore Spots</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/ferry"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/95 hover:bg-white text-[#0A2E52] border border-slate-200 text-sm font-semibold shadow-2xs transition-colors"
                >
                  <Ship className="w-4 h-4 text-[#1D5B96]" />
                  <span>Pasig Ferry Guide</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Featured Destination Card or Skeleton */}
            {isLoading ? (
              <div className="lg:col-span-6">
                <div
                  aria-hidden="true"
                  className="bg-white/95 rounded-xl border border-slate-200/90 p-4 shadow-lg"
                >
                  <SkeletonBlock className="h-72 sm:h-84 lg:h-92 w-full rounded-lg" />
                  <div className="pt-4 px-1 pb-0.5 flex items-center justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <SkeletonBlock className="h-4 w-44" />
                      <SkeletonBlock className="h-3.5 w-36" />
                    </div>
                    <SkeletonBlock className="h-4 w-24" />
                  </div>
                </div>
              </div>
            ) : (
              heroSpot && (
                <div className="lg:col-span-6">
                  <Link
                    to={`/spots/${heroSpot.spot_id}`}
                    className="group block bg-white/95 backdrop-blur-xs rounded-xl border border-slate-200/90 p-4 shadow-lg hover:shadow-xl transition-all"
                  >
                    <div className="relative h-72 sm:h-84 lg:h-92 w-full rounded-lg overflow-hidden bg-slate-100">
                      <SpotImage
                        spot={heroSpot}
                        theme={heroSpot.gallery?.[0]?.theme || 'heritage'}
                        priority
                        className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="pt-4 px-1 pb-0.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold tracking-wider text-[#0A2E52] uppercase">
                          {heroSpot.name}
                        </p>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                          {heroSpot.category} &bull; Brgy. {heroSpot.barangay}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#0A2E52] group-hover:translate-x-0.5 transition-transform shrink-0">
                        Open Guide <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </Link>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* ==================== 2. THREE VALUE PILLARS ==================== */}
      <section className="w-full bg-white border-b border-slate-200/80 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-start gap-4 p-5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
              <div className="w-10 h-10 rounded-lg bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#0A2E52]">
                  Verified local spots
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Updated hours, entrance fees, and open/closed status across Pasig
                  barangays.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
              <div className="w-10 h-10 rounded-lg bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0">
                <Ship className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#0A2E52]">
                  Commuter-ready routes
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Check nearest Pasig River Ferry terminals, jeepneys, and fare
                  estimates before leaving.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
              <div className="w-10 h-10 rounded-lg bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0">
                <Bookmark className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#0A2E52]">
                  Trip shortlist &amp; budget
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Save destinations to your shortlist and tally total entrance costs
                  in one place.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 3. CATEGORY EXPLORER ==================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-14 pb-10">
        <div className="mb-7">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0A2E52] tracking-tight">
            Browse by Interest
          </h2>
          <p className="text-sm sm:text-base text-slate-500 mt-1">
            Explore parks, heritage sites, food strips, and historic parishes across
            Pasig.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORY_CARDS.map((category) => {
            const Icon = category.icon;
            const count = spots.filter(
              (s) => s.category === category.name
            ).length;

            return (
              <Link
                key={category.name}
                to={`${explorePath}?category=${encodeURIComponent(category.name)}`}
                className="group bg-white rounded-xl border border-slate-200/90 p-5 hover:border-[#0A2E52]/40 hover:shadow-md transition-all flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-[#EEF4F9] group-hover:bg-[#0A2E52] text-[#0A2E52] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm sm:text-base font-bold text-[#0A2E52]">
                      {category.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {category.subtitle}
                    </p>
                    {isLoading ? (
                      <SkeletonBlock className="h-3.5 w-20 mt-2.5" />
                    ) : (
                      <p className="text-[11px] font-semibold text-[#1D5B96] mt-2.5">
                        {count} {count === 1 ? 'destination' : 'destinations'}
                      </p>
                    )}
                  </div>
                </div>

                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#0A2E52] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* ==================== 4. FEATURED DESTINATIONS ==================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0A2E52] tracking-tight">
              Featured Pasig Destinations
            </h2>
            <p className="text-sm sm:text-base text-slate-500 mt-1">
              Popular stops with verified operating schedules and commuter
              directions.
            </p>
          </div>

          {isLoading ? (
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Spinner size="xs" label="Loading destinations" />
              <span>Loading directory...</span>
            </span>
          ) : (
            <Link
              to={explorePath}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A2E52] hover:underline"
            >
              View all {spots.length} spots <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {isLoading ? (
          <div
            aria-busy="true"
            aria-label="Loading featured destinations"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
          >
            {[1, 2, 3].map((item) => (
              <SpotCardSkeleton key={item} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredSpots.map((spot) => {
              const isOpen = spot.status === 'Open';

              return (
                <article
                  key={spot.spot_id}
                  className="h-full bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                >
                  <div className="relative h-56 w-full bg-slate-100 overflow-hidden shrink-0">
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

                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/95 text-slate-700 shadow-2xs pointer-events-none">
                      {spot.category}
                    </span>
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <Link
                        to={`/spots/${spot.spot_id}`}
                        className="text-lg font-bold text-[#0A2E52] leading-snug line-clamp-1 hover:underline"
                      >
                        {spot.name}
                      </Link>

                      <span
                        className={`shrink-0 px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                          isOpen
                            ? 'bg-[#EBF5FF] text-[#1D5B96]'
                            : 'bg-red-50 text-red-600'
                        }`}
                      >
                        {spot.status}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5 mb-3">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      Brgy. {spot.barangay}
                    </p>

                    {spot.nearest_ferry_station && (
                      <div className="mb-5">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-[#EEF4F9] text-[#335C81]">
                          <Ship className="w-3.5 h-3.5 shrink-0" />
                          Ferry: {spot.nearest_ferry_station}
                        </span>
                      </div>
                    )}

                    <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <p className="text-[11px] text-slate-400">Entrance fee</p>
                        <p className="text-sm font-bold text-slate-800">
                          {Number(spot.entrance_fee) === 0
                            ? 'Free'
                            : spot.entrance_fee_label ||
                              `₱${Number(spot.entrance_fee).toFixed(2)}`}
                        </p>
                      </div>

                      <Link
                        to={`/spots/${spot.spot_id}`}
                        className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#0A2E52] hover:underline"
                      >
                        View Details <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ==================== 5. COMMUTER GUIDE SPOTLIGHT ==================== */}
      <section className="w-full bg-[#EEF4F9]/75 border-y border-slate-200/80 py-14 lg:py-18 my-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5 space-y-3.5">
              {isLoading ? (
                <SkeletonBlock className="h-72 sm:h-80 w-full rounded-xl" />
              ) : (
                <div className="h-72 sm:h-80 rounded-xl overflow-hidden shadow-sm border border-white bg-slate-200">
                  <SpotImage
                    spot={ferrySpot}
                    theme="park"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              )}

              <Link
                to="/ferry"
                className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs hover:border-[#0A2E52]/30 hover:shadow-sm transition-all flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#0A2E52] text-white flex items-center justify-center shrink-0">
                    <Ship className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0A2E52] truncate">
                      MMDA Pasig River Ferry Service
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {ferryAdvisory?.schedule ||
                        'Mon–Sat • 7:00 AM – 5:30 PM • Free with Valid ID'}
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#EBF5FF] text-[#1D5B96] text-[11px] font-semibold shrink-0">
                  {ferryAdvisory?.status || 'Operating'}
                </span>
              </Link>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-bold tracking-wider text-[#1D5B96] uppercase mb-2">
                Commuter Guide
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#0A2E52] tracking-tight leading-tight mb-4">
                Reach Pasig landmarks by river ferry or jeepney.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mb-8">
                Every listing includes nearest MMDA Pasig River Ferry terminals
                and step-by-step local transfers so you know the exact route
                before heading out.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-300/60 mb-8">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#0A2E52] mb-1">
                    Pasig River Ferry stations
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Check active terminals from Pinagbuhatan to Escolta,
                    operating hours, and nearby landmarks.
                  </p>
                </div>

                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#0A2E52] mb-1">
                    Last-mile jeepney &amp; tricycle tips
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Follow verified Paano Pumunta guides with realistic travel
                    times and fare estimates.
                  </p>
                </div>
              </div>

              <Link
                to="/ferry"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-sm font-semibold transition-colors"
              >
                <span>Open Ferry &amp; Commuter Guide</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 6. HOW IT WORKS + CITYSCAPE BOOKEND ==================== */}
      <section className="relative w-full pt-12 pb-28 sm:pb-36 overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0A2E52] tracking-tight">
              Plan Your Visit in Three Steps
            </h2>
            <p className="text-sm sm:text-base text-slate-500 mt-1">
              Everything you need to check before heading out in Pasig.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {VISIT_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white/95 backdrop-blur-xs rounded-xl border border-slate-200/90 p-6 shadow-2xs"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#1D5B96] mb-2">
                  {item.step}
                </p>
                <h3 className="text-base sm:text-lg font-bold text-[#0A2E52] mb-1.5">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-0 pointer-events-none opacity-90">
          <PasigCityscapeBanner />
        </div>
      </section>
    </div>
  );
}