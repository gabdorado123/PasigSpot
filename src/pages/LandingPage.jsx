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
  Route,
} from 'lucide-react';
import SpotImage from '../components/SpotImage';
import PasigCityscapeBanner from '../components/PasigCityscapeBanner';
import { PASIG_SPOTS } from '../data/pasigSpots';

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

export default function LandingPage({
  savedIds = [],
  onToggleSave,
  explorePath = '/explore',
}) {
  const heroSpot =
    PASIG_SPOTS.find((s) => s.name.includes('Pasig City Museum')) ||
    PASIG_SPOTS[1] ||
    PASIG_SPOTS[0];

  const featuredSpots = PASIG_SPOTS.slice(0, 3);
  const ferrySpot = PASIG_SPOTS[0];

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] text-slate-900">
      {/* ==================== 1. HERO SECTION + PASIG CITYSCAPE ==================== */}
      <section className="relative w-full bg-gradient-to-b from-[#F4F9FE] via-[#EEF5FC] to-[#E6F0FA] border-b border-slate-200/80 py-14 sm:py-16 lg:py-24 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 z-0 pointer-events-none">
          <PasigCityscapeBanner />
        </div>

        <div className="relative z-10 w-full px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            {/* Left Column */}
            <div className="lg:col-span-6">
              <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-bold text-[#0A2E52] tracking-tight leading-[1.12] mb-5">
                Your next discovery
                <br />
                is right here in Pasig.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-8">
                Heritage landmarks, green escapes, and neighborhood flavors.
                Discover the spots—and the commute—that make every Pasig
                adventure worth taking.
              </p>

              <div className="mb-4">
                <Link
                  to={explorePath}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-sm font-semibold shadow-xs transition-colors"
                >
                  <span>Explore Spots</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <p className="text-xs sm:text-sm text-slate-500">
                Discover a spot. Find your way. Make it a memory.
              </p>

              <div className="mt-9 pt-6 border-t border-slate-300/60 flex items-start gap-3.5 max-w-lg">
                <div className="w-9 h-9 rounded-lg bg-white/90 border border-slate-200/80 text-[#0A2E52] flex items-center justify-center shrink-0 mt-0.5">
                  <Route className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-[#0A2E52]">
                    Made for the journey, too.
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
                    Fast ferry, jeepney, and tricycle guidance alongside your
                    next destination.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Featured Destination Card */}
            {heroSpot && (
              <div className="lg:col-span-6">
                <Link
                  to={`/spots/${heroSpot.spot_id}`}
                  className="group block bg-white/95 backdrop-blur-xs rounded-2xl border border-white p-4 shadow-lg hover:shadow-xl transition-all"
                >
                  <div className="relative h-72 sm:h-84 lg:h-96 w-full rounded-xl overflow-hidden bg-slate-100">
                    <SpotImage
                      spot={heroSpot}
                      theme={heroSpot.gallery?.[0]?.theme || 'heritage'}
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    />

                    <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/95 text-[#0A2E52] shadow-xs">
                      Featured Landmark
                    </span>

                    <span className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0A2E52]/90 text-white backdrop-blur-xs">
                      <Ship className="w-3.5 h-3.5 text-sky-300" />
                      {heroSpot.nearest_ferry_station}
                    </span>
                  </div>

                  <div className="pt-4 px-1.5 pb-1 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold tracking-wider text-[#0A2E52] uppercase">
                        {heroSpot.name}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        {heroSpot.category} • Brgy. {heroSpot.barangay}
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#0A2E52] group-hover:translate-x-0.5 transition-transform">
                      Open Guide <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==================== 2. THREE VALUE PILLARS ==================== */}
      <section className="w-full bg-white border-b border-slate-200/80 py-10 px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          <div className="flex items-start gap-4 p-5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
            <div className="w-10 h-10 rounded-xl bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#0A2E52]">
                Local discoveries
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Find places beyond your usual route across Pasig barangays.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
            <div className="w-10 h-10 rounded-xl bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0">
              <Ship className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#0A2E52]">
                Commuter-friendly
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Know which ferry station or jeepney route to take before you go.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
            <div className="w-10 h-10 rounded-xl bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0">
              <Bookmark className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#0A2E52]">
                Your own shortlist
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Save spots and estimate entrance fees for your next day out.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 3. CATEGORY EXPLORER ==================== */}
      <section className="w-full px-6 lg:px-12 pt-16 pb-12">
        <div className="mb-7">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0A2E52] tracking-tight">
            A spot for every kind of day
          </h2>
          <p className="text-sm sm:text-base text-slate-500 mt-1">
            Follow your curiosity. Find your kind of Pasig.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORY_CARDS.map((category) => {
            const Icon = category.icon;
            const count = PASIG_SPOTS.filter(
              (s) => s.category === category.name
            ).length;

            return (
              <Link
                key={category.name}
                to={`${explorePath}?category=${encodeURIComponent(category.name)}`}
                className="group bg-white rounded-xl border border-slate-200/90 p-6 hover:border-[#0A2E52]/40 hover:shadow-md transition-all flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF4F9] group-hover:bg-[#0A2E52] text-[#0A2E52] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm sm:text-base font-bold text-[#0A2E52]">
                      {category.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {category.subtitle}
                    </p>
                    <p className="text-[11px] font-semibold text-[#1D5B96] mt-2.5">
                      {count} {count === 1 ? 'destination' : 'destinations'}
                    </p>
                  </div>
                </div>

                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#0A2E52] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* ==================== 4. START WITH A LOCAL FAVORITE ==================== */}
      <section className="w-full px-6 lg:px-12 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0A2E52] tracking-tight">
              Start with a local favorite
            </h2>
            <p className="text-sm sm:text-base text-slate-500 mt-1">
              A green escape, a glimpse of history, and a story waiting around
              the corner.
            </p>
          </div>

          <Link
            to={explorePath}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A2E52] hover:underline"
          >
            Explore all spots <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredSpots.map((spot) => {
            const isSaved = savedIds.includes(spot.spot_id);
            const isOpen = spot.status === 'Open';

            return (
              <article
                key={spot.spot_id}
                className="h-full bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                <div className="relative h-60 w-full bg-slate-100 overflow-hidden shrink-0">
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

                  <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/95 text-slate-700 shadow-2xs pointer-events-none">
                    {spot.category}
                  </span>

                  {onToggleSave && (
                    <button
                      type="button"
                      onClick={() => onToggleSave(spot.spot_id)}
                      aria-label={
                        isSaved ? 'Remove from saved spots' : 'Save spot'
                      }
                      className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 flex items-center justify-center shadow-2xs hover:scale-105 transition-transform cursor-pointer"
                    >
                      <Bookmark
                        className={`w-4 h-4 ${
                          isSaved
                            ? 'text-[#0A2E52] fill-[#0A2E52]'
                            : 'text-slate-600'
                        }`}
                      />
                    </button>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col">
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

                  <div className="mb-5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-[#EEF4F9] text-[#335C81]">
                      <Ship className="w-3.5 h-3.5 shrink-0" />
                      Ferry: {spot.nearest_ferry_station}
                    </span>
                  </div>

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
      </section>

      {/* ==================== 5. COMMUTER GUIDE SPOTLIGHT ==================== */}
      <section className="w-full bg-[#EEF4F9]/75 border-y border-slate-200/80 py-16 lg:py-20 px-6 lg:px-12 my-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-5 relative">
            <div className="h-84 sm:h-96 rounded-2xl overflow-hidden shadow-md border border-white bg-slate-200">
              <SpotImage
                spot={ferrySpot}
                theme="park"
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:left-5 sm:right-5 bg-white/95 backdrop-blur-xs rounded-xl border border-slate-200/90 p-4 shadow-md flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#0A2E52] text-white flex items-center justify-center shrink-0">
                  <Ship className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0A2E52]">
                    Pasig River Ferry Service
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Mon–Sat • 7:00 AM – 5:30 PM • Free with Valid ID
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-[#EBF5FF] text-[#1D5B96] text-[11px] font-semibold shrink-0">
                Active Route
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-bold tracking-wider text-[#1D5B96] uppercase mb-2">
              Commuter Guide
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0A2E52] tracking-tight leading-tight mb-4">
              Great spots.
              <br />A clearer way to get there.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mb-8">
              From ferry stations to the last stretch of your trip, find
              commuter guidance right where you discover your next stop.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-300/60 mb-8">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#0A2E52] mb-1">
                  Ferry connections
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  See nearby stations for ferry-accessible spots along the Pasig
                  River.
                </p>
              </div>

              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#0A2E52] mb-1">
                  Step-by-step directions
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Plan the jeepney, tricycle, and walking parts of your visit.
                </p>
              </div>
            </div>

            <Link
              to={`/spots/${ferrySpot?.spot_id || 1}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-sm font-semibold transition-colors"
            >
              <span>View Commuter Guide</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ==================== 6. HOW IT WORKS + CITYSCAPE BOOKEND ==================== */}
      <section className="relative w-full pt-14 pb-28 sm:pb-36 overflow-hidden">
        <div className="relative z-10 w-full px-6 lg:px-12">
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0A2E52] tracking-tight">
              From &ldquo;where to?&rdquo; to &ldquo;let&rsquo;s go.&rdquo;
            </h2>
            <p className="text-sm sm:text-base text-slate-500 mt-1">
              A little planning. A lot more exploring.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            <div className="bg-white/95 backdrop-blur-xs rounded-2xl border border-slate-200/90 p-7 shadow-2xs">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#EEF4F9] text-xs font-bold text-[#0A2E52] mb-4">
                01
              </span>
              <h3 className="text-base sm:text-lg font-bold text-[#0A2E52] mb-1.5">
                Find your spot
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Browse by interest and discover places that fit your kind of
                day.
              </p>
            </div>

            <div className="bg-white/95 backdrop-blur-xs rounded-2xl border border-slate-200/90 p-7 shadow-2xs">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#EEF4F9] text-xs font-bold text-[#0A2E52] mb-4">
                02
              </span>
              <h3 className="text-base sm:text-lg font-bold text-[#0A2E52] mb-1.5">
                Know your route
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Check destination details and commuter guidance before heading
                out.
              </p>
            </div>

            <div className="bg-white/95 backdrop-blur-xs rounded-2xl border border-slate-200/90 p-7 shadow-2xs">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#EEF4F9] text-xs font-bold text-[#0A2E52] mb-4">
                03
              </span>
              <h3 className="text-base sm:text-lg font-bold text-[#0A2E52] mb-1.5">
                Save it for later
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Build your own list of places to visit whenever adventure calls.
              </p>
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-0 pointer-events-none opacity-90">
          <PasigCityscapeBanner />
        </div>
      </section>
    </div>
  );
}