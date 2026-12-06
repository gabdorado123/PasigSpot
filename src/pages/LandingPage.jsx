import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Church,
  Landmark,
  Search,
  Trees,
  Utensils,
} from 'lucide-react';
import PasigCityscapeBanner from '../components/PasigCityscapeBanner';
import SpotCard from '../components/SpotCard';
import { usePasigSpots } from '../data/pasigSpotsStore';

const CATEGORIES = [
  { name: 'Nature & Parks', icon: Trees },
  { name: 'Heritage & Culture', icon: Landmark },
  { name: 'Food & Lifestyle', icon: Utensils },
  { name: 'Religious', icon: Church },
];

export default function LandingPage({
  savedIds = [],
  onToggleSave,
  onRequestRemove,
}) {
  const { spots, error } = usePasigSpots();
  const featuredSpots = spots.slice(0, 3);

  return (
    <div className="min-h-screen w-full bg-[#F6F8FB] text-slate-900">
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-[#F4F9FE] via-[#EEF5FC] to-[#E6F0FA] py-14 sm:py-16">
        <div className="pointer-events-none absolute inset-x-0 bottom-0">
          <PasigCityscapeBanner />
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="max-w-3xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#1D5B96]">
              Pasig City Tourist Spot Directory
            </p>
            <h1 className="mb-5 text-4xl font-bold leading-tight tracking-tight text-[#0A2E52] sm:text-5xl">
              Find a place to visit in Pasig City.
            </h1>
            <p className="mb-8 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Search local parks, heritage sites, food spots, and places of
              worship. Compare entrance fees, hours, and barangays in one
              directory.
            </p>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A2E52] px-6 py-3.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#07213C]"
            >
              <Search className="h-4 w-4" />
              Search tourist spots
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10">
        {error && (
          <p
            role="alert"
            className="mb-8 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <section className="mb-12">
          <div className="mb-6">
            <h2 className="text-2xl font-bold tracking-tight text-[#0A2E52]">
              Browse by category
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose a type of place to explore.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map(({ name, icon: Icon }) => (
              <Link
                key={name}
                to={`/explore?category=${encodeURIComponent(name)}`}
                className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white p-5 transition-colors hover:border-[#0A2E52]/40 hover:bg-[#F8FAFC]"
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF4F9] text-[#0A2E52]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-bold text-[#0A2E52]">
                    {name}
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </section>

        <section className="mb-12 rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF4F9] text-[#0A2E52]">
              <Bookmark className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-[#0A2E52]">
                Keep your own saved list
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
                Sign in to bookmark spots and return to your personal list
                whenever you need it.
              </p>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#0A2E52]">
                Tourist spots in Pasig
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Browse details or save a spot to your list.
              </p>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A2E52] hover:underline"
            >
              View all spots <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {featuredSpots.length > 0 && (
            <div className="grid gap-6 lg:grid-cols-2">
              {featuredSpots.map((spot) => (
                <SpotCard
                  key={spot.spot_id}
                  spot={spot}
                  isSaved={savedIds.includes(spot.spot_id)}
                  onToggleSave={onToggleSave}
                  onRequestRemove={onRequestRemove}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
