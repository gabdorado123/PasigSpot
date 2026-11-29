import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Ship, ChevronDown } from 'lucide-react';
import SpotCard from '../components/SpotCard';
import PasigCityscapeBanner from '../components/PasigCityscapeBanner';
import { PASIG_SPOTS } from '../data/pasigSpots';

const CATEGORIES = [
  'All',
  'Nature & Parks',
  'Heritage & Culture',
  'Food & Lifestyle',
  'Religious',
];

export default function ExplorePage({ savedIds = [], onToggleSave }) {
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

  const filteredSpots = PASIG_SPOTS.filter((spot) => {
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
    <div className="min-h-screen w-full bg-[#F8FAFC] pb-16">
      {/* Left-Aligned, Vertically Centered Hero & Search Banner */}
      <section className="relative w-full bg-gradient-to-b from-[#F4F9FE] via-[#EEF5FC] to-[#E6F0FA] border-b border-slate-200/80 py-14 sm:py-16 lg:py-20 overflow-hidden">
        {/* Background Pasig Cityscape & Cable-Stayed Bridge Artwork */}
        <div className="absolute inset-x-0 bottom-0 z-0 pointer-events-none">
          <PasigCityscapeBanner />
        </div>

        {/* Left-Aligned Content Block Centered Vertically */}
        <div className="relative z-10 w-full px-6 lg:px-12">
          <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold text-[#0A2E52] tracking-tight mb-2">
            Discover Pasig City, Commuter-Style
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mb-6">
            Explore heritage landmarks, parks, and food hubs with step-by-step
            Pasig River Ferry &amp; jeepney guides.
          </p>

          <form
            onSubmit={handleSearchSubmit}
            className="w-full flex items-center bg-white/95 backdrop-blur-xs border border-slate-200/90 rounded-xl p-1.5 shadow-sm focus-within:border-[#0A2E52] focus-within:ring-2 focus-within:ring-[#0A2E52]/10 transition-all"
          >
            <Search className="w-5 h-5 text-slate-400 ml-3.5 shrink-0" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setAppliedQuery(e.target.value);
              }}
              placeholder="Search tourist spots or barangay, e.g., Maybunga, Kapitolyo..."
              className="w-full px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 bg-transparent focus:outline-none"
            />
            <button
              type="submit"
              className="px-7 py-2.5 bg-[#0A2E52] text-white text-sm font-medium rounded-lg hover:bg-[#07213C] transition-colors shrink-0 cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Filters & Destination Grid */}
      <main className="w-full px-6 lg:px-12 pt-7">
        {/* Category Pills, Entrance Fee Dropdown & Ferry-Accessible Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <div className="flex flex-wrap items-center gap-2.5">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0A2E52] text-white shadow-2xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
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
                className="appearance-none bg-white border border-slate-200 text-slate-700 text-xs font-medium rounded-lg pl-3.5 pr-8 py-2 hover:bg-slate-50 focus:outline-none focus:border-[#0A2E52] cursor-pointer"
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
            className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Ship className="w-4 h-4 text-[#0A2E52]" />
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
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base sm:text-lg font-bold text-[#0A2E52]">
            Explore destinations
          </h2>
          <span className="text-xs text-slate-400 font-medium">
            {filteredSpots.length}{' '}
            {filteredSpots.length === 1 ? 'spot' : 'spots'} to discover
          </span>
        </div>

        {/* 2-Column Destination Cards Grid */}
        {filteredSpots.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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
          <div className="bg-white rounded-2xl border border-slate-200/90 py-14 px-6 text-center">
            <p className="text-base font-bold text-[#0A2E52] mb-1.5">
              No matching Pasig destinations found
            </p>
            <p className="text-sm text-slate-500 mb-5">
              Try clearing your search term or switching category and ferry filters.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-5 py-2.5 rounded-lg bg-[#0A2E52] text-white text-xs sm:text-sm font-medium hover:bg-[#07213C] transition-colors cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        )}
      </main>
    </div>
  );
}