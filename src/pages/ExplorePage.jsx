import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Ship, ChevronDown, X } from 'lucide-react';
import SpotCard, { SpotCardSkeleton } from '../components/SpotCard';
import PasigCityscapeBanner from '../components/PasigCityscapeBanner';
import {
  SkeletonBlock,
  SlowConnectionNotice,
  Spinner,
} from '../components/LoadingPrimitives';
import { usePasigSpotsQuery } from '../data/pasigSpotsStore';

const CATEGORIES = [
  'All',
  'Nature & Parks',
  'Heritage & Culture',
  'Food & Lifestyle',
  'Religious',
];

export default function ExplorePage({ savedIds = [], onToggleSave }) {
  const { spots, isLoading, isSlowConnection, reload } = usePasigSpotsQuery();
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category');

  const [searchInput, setSearchInput] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(
    CATEGORIES.includes(initialCategory) ? initialCategory : 'All'
  );
  const [feeFilter, setFeeFilter] = useState('All');
  const [ferryOnly, setFerryOnly] = useState(false);

  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat && CATEGORIES.includes(cat)) {
      setSelectedCategory(cat);
    } else if (!cat) {
      setSelectedCategory('All');
    }
  }, [searchParams]);

  const hasActiveFilters =
    Boolean(appliedQuery) ||
    selectedCategory !== 'All' ||
    feeFilter !== 'All' ||
    ferryOnly;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setAppliedQuery(searchInput.trim());
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setAppliedQuery('');
    setSelectedCategory('All');
    setFeeFilter('All');
    setFerryOnly(false);
  };

  const filteredSpots = spots.filter((spot) => {
    const q = appliedQuery.toLowerCase();
    const matchesQuery =
      !q ||
      spot.name.toLowerCase().includes(q) ||
      spot.barangay.toLowerCase().includes(q) ||
      spot.category.toLowerCase().includes(q) ||
      (spot.description && spot.description.toLowerCase().includes(q)) ||
      (spot.nearest_ferry_station &&
        spot.nearest_ferry_station.toLowerCase().includes(q));

    const matchesCategory =
      selectedCategory === 'All' || spot.category === selectedCategory;

    const feeValue = Number(spot.entrance_fee || 0);
    const matchesFee =
      feeFilter === 'All' ||
      (feeFilter === 'Free' && feeValue === 0) ||
      (feeFilter === 'Paid' && feeValue > 0);

    const matchesFerry =
      !ferryOnly || Number(spot.is_ferry_accessible) === 1;

    return matchesQuery && matchesCategory && matchesFee && matchesFerry;
  });

  return (
    <div className="min-h-screen w-full bg-[#F6F8FB] pb-16">
      {/* Hero & Search Banner */}
      <section className="relative w-full bg-gradient-to-b from-[#F4F9FE] via-[#EEF5FC] to-[#E6F0FA] border-b border-slate-200/80 py-12 sm:py-16 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 z-0 pointer-events-none">
          <PasigCityscapeBanner />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold text-[#0A2E52] tracking-tight mb-2">
            Explore Pasig Destinations
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mb-6">
            Search parks, heritage sites, food strips, and parishes—complete with
            operating hours, entrance fees, and ferry or jeepney directions.
          </p>

          <form
            onSubmit={handleSearchSubmit}
            className="w-full max-w-4xl flex items-center bg-white/95 backdrop-blur-xs border border-slate-200/90 rounded-xl p-1.5 shadow-sm focus-within:border-[#0A2E52] focus-within:ring-2 focus-within:ring-[#0A2E52]/10 transition-all"
          >
            <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setAppliedQuery(e.target.value);
              }}
              placeholder="Search spot name, barangay, or ferry terminal (e.g., Kapitolyo, Pinagbuhatan)..."
              className="w-full px-3 py-2 text-sm text-slate-800 placeholder-slate-400 bg-transparent focus:outline-none"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setAppliedQuery('');
                }}
                aria-label="Clear search"
                className="p-1.5 mr-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#0A2E52] text-white text-sm font-semibold rounded-lg hover:bg-[#07213C] transition-colors shrink-0 cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Filters & Destination Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-7">
        {isSlowConnection && <SlowConnectionNotice onRetry={reload} />}

        {/* Category Pills, Entrance Fee Dropdown & Ferry-Accessible Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3.5 mb-7">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0A2E52] text-white shadow-2xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-[#0A2E52]'
                  }`}
                >
                  {category}
                </button>
              );
            })}

            {/* Entrance Fee Select */}
            <div className="relative">
              <select
                aria-label="Filter by entrance fee"
                value={feeFilter}
                onChange={(e) => setFeeFilter(e.target.value)}
                className="appearance-none bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg pl-3.5 pr-8 py-2 hover:bg-slate-50 focus:outline-none focus:border-[#0A2E52] cursor-pointer"
              >
                <option value="All">Entrance Fee: All</option>
                <option value="Free">Entrance Fee: Free</option>
                <option value="Paid">Entrance Fee: Paid</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Ferry-Accessible Only Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={ferryOnly}
            onClick={() => setFerryOnly((prev) => !prev)}
            className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              ferryOnly
                ? 'bg-[#EEF4F9] border-[#1D5B96]/40 text-[#0A2E52]'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Ship className="w-4 h-4 text-[#1D5B96]" />
            <span>Ferry-Accessible Only</span>
            <span
              className={`w-8 h-4.5 rounded-full p-0.5 transition-colors flex items-center ${
                ferryOnly ? 'bg-[#0A2E52]' : 'bg-slate-200'
              }`}
            >
              <span
                className={`w-3.5 h-3.5 rounded-full bg-white shadow-2xs transition-transform ${
                  ferryOnly ? 'translate-x-3.5' : 'translate-x-0'
                }`}
              />
            </span>
          </button>
        </div>

        {/* Section Heading & Count */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-3">
            <h2 className="text-base sm:text-lg font-bold text-[#0A2E52]">
              {selectedCategory === 'All'
                ? 'All Pasig Destinations'
                : selectedCategory}
            </h2>

            {isLoading ? (
              <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-xs font-medium text-slate-500">
                <Spinner size="xs" label="Loading destinations" />
                <SkeletonBlock className="h-3.5 w-10" />
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-xs font-semibold text-slate-600">
                {filteredSpots.length}{' '}
                {filteredSpots.length === 1 ? 'spot' : 'spots'}
              </span>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-semibold text-[#1D5B96] hover:text-[#0A2E52] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* 2-Column Destination Cards Grid or Skeletons */}
        {isLoading ? (
          <div
            aria-busy="true"
            aria-label="Loading Pasig destinations"
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {[1, 2, 3, 4].map((item) => (
              <SpotCardSkeleton key={item} />
            ))}
          </div>
        ) : filteredSpots.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredSpots.map((spot) => (
              <SpotCard
                key={spot.spot_id}
                spot={spot}
                isSaved={savedIds.includes(spot.spot_id)}
                onToggleSave={onToggleSave}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200/90 py-14 px-6 text-center">
            <p className="text-base font-bold text-[#0A2E52] mb-1.5">
              No matching Pasig destinations found
            </p>
            <p className="text-sm text-slate-500 mb-5">
              Try clearing your search term or switching category and ferry filters.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-5 py-2.5 rounded-xl bg-[#0A2E52] text-white text-xs sm:text-sm font-semibold hover:bg-[#07213C] transition-colors cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        )}
      </main>
    </div>
  );
}