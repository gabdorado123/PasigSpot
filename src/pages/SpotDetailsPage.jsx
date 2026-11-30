import { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Ship,
  Bus,
  Clock,
  Ticket,
  MapPin,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Check,
  Images,
} from 'lucide-react';
import SpotImage from '../components/SpotImage';
import CommutePlannerCard from '../components/CommutePlannerCard';
import { PASIG_SPOTS } from '../data/pasigSpots';

export default function SpotDetailsPage({ savedIds, onToggleSave }) {

    function getGoodToKnowTips(spot) {
  if (spot?.good_to_know?.length > 0) {
    return spot.good_to_know;
  }

  if (spot?.category === 'Nature & Parks') {
    return [
      'Bring drinking water and sun protection.',
      'Wear comfortable shoes for walking.',
      'Check facility availability before your visit.',
    ];
  }

  if (spot?.category === 'Heritage & Culture' || spot?.category === 'Religious') {
    return [
      'Observe respectful dress and quiet etiquette inside.',
      'Bring a valid ID for registration or ferry boarding.',
      'Check schedule advisories before your visit.',
    ];
  }

  return [
    'Bring small bills or cash for local fares and stalls.',
    'Wear comfortable shoes for walking.',
    'Check operating hours before heading out.',
  ];
}

  const { id } = useParams();
  const { hash } = useLocation();
  const spot = PASIG_SPOTS.find((item) => item.spot_id === Number(id));

  const gallery =
    spot?.gallery?.length > 0
      ? spot.gallery
      : spot
      ? [{ url: spot.image_url, caption: spot.name, theme: 'park' }]
      : [];

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  // Scroll to commute guide or top and reset gallery when switching spots
  useEffect(() => {
    setActivePhotoIdx(0);
    if (hash === '#commute-guide') {
      const el = document.getElementById('commute-guide');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id, hash]);

  if (!spot) {
    return (
      <div className="min-h-[70vh] bg-[#F6F8FB] flex flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-bold text-[#0A2E52] mb-2">
          Destination not found
        </h1>
        <p className="text-sm text-slate-500 mb-5">
          The tourist spot you are looking for may have been removed or moved.
        </p>
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0A2E52] text-white text-sm font-medium hover:bg-[#07213C]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Explore Spots
        </Link>
      </div>
    );
  }

  const isSaved = savedIds.includes(spot.spot_id);
  const isOpen = spot.status === 'Open';
  const hasFerry = Number(spot.is_ferry_accessible) === 1;
  const activePhoto = gallery[activePhotoIdx] || gallery[0];

  const handlePrevPhoto = () => {
    setActivePhotoIdx((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
  };

  const handleNextPhoto = () => {
    setActivePhotoIdx((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] pb-16">
      {/* Top Breadcrumb & Title Header */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="w-full px-6 lg:px-12 py-6 sm:py-8">
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-500 hover:text-[#0A2E52] transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Explore Spots
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#EEF4F9] text-[#0A2E52]">
                  {spot.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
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

              <h1 className="text-2xl sm:text-3xl font-bold text-[#0A2E52] tracking-tight">
                {spot.name}
              </h1>
              <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 mt-1.5">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                {spot.address}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onToggleSave(spot.spot_id)}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors shrink-0 cursor-pointer ${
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
        </div>
      </section>

      {/* Main Content Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        {/* Interactive Spot Photo Gallery */}
        <section aria-label="Spot photo gallery" className="mb-8">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-3 sm:p-4 shadow-2xs">
            {/* Active Main Photo Stage */}
            <div className="relative aspect-[16/9] max-h-[460px] w-full rounded-xl overflow-hidden bg-slate-100">
              <SpotImage
                src={activePhoto.url}
                alt={activePhoto.caption}
                theme={activePhoto.theme}
                className="w-full h-full object-cover transition-all duration-300"
              />

              {/* Bottom Caption & Photo Counter Scrim */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent p-4 sm:p-5 flex items-end justify-between gap-4">
                <p className="text-xs sm:text-sm font-medium text-white">
                  {activePhoto.caption}
                </p>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/50 text-white text-xs font-medium backdrop-blur-xs shrink-0">
                  <Images className="w-3.5 h-3.5" />
                  {activePhotoIdx + 1} / {gallery.length}
                </span>
              </div>

              {/* Prev / Next Gallery Arrows */}
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevPhoto}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-slate-800 hover:bg-white flex items-center justify-center shadow-md transition-transform hover:scale-105 cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextPhoto}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-slate-800 hover:bg-white flex items-center justify-center shadow-md transition-transform hover:scale-105 cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Strip */}
            {gallery.length > 1 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3 mt-3">
                {gallery.map((item, idx) => {
                  const isSelected = idx === activePhotoIdx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActivePhotoIdx(idx)}
                      className={`group relative aspect-[16/10] rounded-lg overflow-hidden bg-slate-100 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'ring-2 ring-[#0A2E52] ring-offset-2'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                    >
                      <SpotImage
                        src={item.url}
                        alt={item.caption}
                        theme={item.theme}
                        className="w-full h-full object-cover"
                      />
                      <span className="hidden sm:block absolute inset-x-0 bottom-0 bg-slate-950/65 text-white text-[11px] px-2 py-1 truncate">
                        {item.caption}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Two-Column Body: Editorial & Commute Guide (Left) + Commute Planner (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Columns */}
          <div className="lg:col-span-7 space-y-6">
            {/* Key Info Strip */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
              <div className="pb-3 sm:pb-0 sm:pr-4 flex items-start gap-3">
                <Ticket className="w-4 h-4 text-[#0A2E52] mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                    Entrance Fee
                  </p>
                  <p className="text-sm font-semibold text-slate-800 mt-0.5">
                    {spot.entrance_fee_label || 'Free'}
                  </p>
                </div>
              </div>

              <div className="py-3 sm:py-0 sm:px-4 flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#0A2E52] mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                    Operating Hours
                  </p>
                  <p className="text-sm font-semibold text-slate-800 mt-0.5">
                    {spot.operating_hours}
                  </p>
                </div>
              </div>

              <div className="pt-3 sm:pt-0 sm:pl-4 flex items-start gap-3">
                <Ship className="w-4 h-4 text-[#0A2E52] mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                    Nearest Ferry
                  </p>
                  <p className="text-sm font-semibold text-slate-800 mt-0.5">
                    {hasFerry ? spot.nearest_ferry_station : 'Not Ferry-Accessible'}
                  </p>
                </div>
              </div>
            </div>

{/* About & Highlights Card */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-6">
              <h2 className="text-lg font-bold text-[#0A2E52] mb-2">
                {spot.tagline || `About ${spot.name}`}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-5">
                {spot.description}
              </p>

              {spot.highlights?.length > 0 && (
                <div className="pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                    What to See &amp; Do
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {spot.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-center gap-2 text-xs sm:text-sm text-slate-700"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0A2E52] shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Good to know before you go */}
              <div className="mt-5 pt-5 border-t border-slate-100">
                <h3 className="text-sm sm:text-base font-bold text-[#0A2E52] mb-3.5">
                  Good to know before you go
                </h3>
                <ul className="space-y-3">
                  {getGoodToKnowTips(spot).map((tip, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-xs sm:text-sm text-slate-600"
                    >
                      <Check className="w-4 h-4 text-[#335C81] mt-0.5 shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

{/* Verified Paano Pumunta Card */}
            <div id="commute-guide" className="bg-white rounded-xl border border-slate-200/90 p-6 scroll-mt-24">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-lg font-bold text-[#0A2E52]">
                  Paano Pumunta (Sakay &amp; Ferry Guide)
                </h2>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  Verified route • ₱13–₱25 est. fare
                </span>
              </div>

              {/* MMDA Pasig River Ferry 4-Station Strip */}
              <div className="mb-5 p-3.5 rounded-xl bg-[#EEF4F9]/80 border border-slate-200/80">
                <p className="text-xs font-bold text-[#0A2E52] mb-1.5">
                  Pasig City MMDA Ferry Stations (C5 &amp; Ortigas Traffic-Free Alternative)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {['Maybunga', 'San Joaquin', 'Kalawaan', 'Pinagbuhatan'].map(
                    (st) => {
                      const isNearest =
                        hasFerry &&
                        spot.nearest_ferry_station
                          ?.toLowerCase()
                          .includes(st.toLowerCase());
                      return (
                        <span
                          key={st}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                            isNearest
                              ? 'bg-[#0A2E52] text-white'
                              : 'bg-white text-slate-600 border border-slate-200'
                          }`}
                        >
                          {st} Station{isNearest ? ' (Nearest)' : ''}
                        </span>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="space-y-5">
                {hasFerry && spot.ferry_guide && (
                  <div className="pl-4 border-l-2 border-sky-500">
                    <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0A2E52] mb-1">
                      <Ship className="w-4 h-4 text-sky-600" />
                      Pasig River Ferry Option ({spot.nearest_ferry_station})
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {spot.ferry_guide}
                    </p>
                  </div>
                )}

                {spot.jeepney_guide && (
                  <div className="pl-4 border-l-2 border-slate-300">
                    <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0A2E52] mb-1">
                      <Bus className="w-4 h-4 text-slate-500" />
                      Jeepney / Tricycle Route (Pasig Palengke &amp; MRT Shaw Crossing)
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {spot.jeepney_guide}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right 5 Columns — Sticky Commute Planner */}
          <aside className="lg:col-span-5 lg:sticky lg:top-32">
            <CommutePlannerCard spot={spot} />
          </aside>
        </div>
      </main>
    </div>
  );
}