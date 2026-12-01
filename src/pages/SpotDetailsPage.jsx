import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Ship,
  Bus,
  Clock,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Check,
  Copy,
  Images,
  Info,
  Star,
  Share2,
  AlertTriangle,
  Flag,
} from 'lucide-react';
import SpotImage from '../components/SpotImage';
import CommutePlannerCard from '../components/CommutePlannerCard';
import TouristReviewsSection from '../components/TouristReviewsSection';
import ReportModal from '../components/ReportModal';
import {
  SpotDetailsSkeleton,
  SlowConnectionNotice,
} from '../components/LoadingPrimitives';
import { useToast } from '../context/useToast';
import { usePasigSpotsQuery } from '../data/pasigSpotsStore';
import { getSpotRatingSummary } from '../data/pasigReviewsData';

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

function parseTransitGuide(text, fallbackFare) {
  if (!text) return { instructions: '', fare: fallbackFare };
  const fareMatch = text.match(/Fare:\s*([^.]+)\.?/i);
  const fare = fareMatch ? fareMatch[1].trim() : fallbackFare;
  const instructions = text.replace(/\s*Fare:\s*[^.]+\.?/i, '').trim();
  return { instructions, fare };
}

export default function SpotDetailsPage({ savedIds, onToggleSave, user }) {
  const { id } = useParams();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { spots, isLoading, isSlowConnection, reload } = usePasigSpotsQuery();
  const spot = spots.find((item) => item.spot_id === Number(id));
  const gallery =
    spot?.gallery?.length > 0
      ? spot.gallery
      : spot
      ? [{ url: spot.image_url, caption: spot.name, theme: 'park' }]
      : [];

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedContact, setCopiedContact] = useState(null);
  const [isReportSpotOpen, setIsReportSpotOpen] = useState(false);
  const [ratingSummary, setRatingSummary] = useState(() =>
    spot ? getSpotRatingSummary(spot.spot_id) : { average: 0, count: 0 }
  );
  const reviewsRef = useRef(null);

  // Sync hero rating summary when switching spots
  useEffect(() => {
    if (!spot) return;
    setRatingSummary(getSpotRatingSummary(spot.spot_id));
  }, [spot]);

  // Reset gallery and share state when switching spots
  useEffect(() => {
    setActivePhotoIdx(0);
    setCopiedLink(false);
    setCopiedContact(null);
    setIsReportSpotOpen(false);
  }, [id]);

  // Scroll to commute planner anchor or top of page
  useEffect(() => {
    if (isLoading) return;
    if (hash === '#commute-planner') {
      const timer = setTimeout(() => {
        const plannerEl = document.getElementById('commute-planner');
        if (plannerEl) {
          plannerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 80);
      return () => clearTimeout(timer);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id, hash, isLoading]);

  // Keyboard navigation for gallery
  useEffect(() => {
    if (gallery.length <= 1) return;
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') {
        setActivePhotoIdx((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
      } else if (e.key === 'ArrowRight') {
        setActivePhotoIdx((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gallery.length]);

  const handleBack = () => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/explore');
    }
  };

  if (isLoading) {
    return (
      <>
        {isSlowConnection && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-5">
            <SlowConnectionNotice onRetry={reload} />
          </div>
        )}
        <SpotDetailsSkeleton />
      </>
    );
  }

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
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A2E52] text-white text-sm font-semibold hover:bg-[#07213C] transition-colors"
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
  const ferryParsed = parseTransitGuide(spot.ferry_guide, 'Free with Valid ID');
  const jeepneyParsed = parseTransitGuide(spot.jeepney_guide, '₱13–₱25');

  const handleReviewsChange = () => {
    setRatingSummary(getSpotRatingSummary(spot.spot_id));
  };

  // Split entrance fee label if separated by "|" (e.g., "Free | Paid Amenities & Attractions")
  const feeParts = (spot.entrance_fee_label || 'Free')
    .split('|')
    .map((p) => p.trim())
    .filter(Boolean);
  const primaryFee = feeParts[0] || 'Free';
  const secondaryFeeNote = feeParts.slice(1).join(' • ');

  const handlePrevPhoto = () => {
    setActivePhotoIdx((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
  };

  const handleNextPhoto = () => {
    setActivePhotoIdx((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
  };

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      showToast({
        type: 'success',
        title: 'Link Copied',
        message: `Share link for ${spot.name} copied to your clipboard.`,
      });
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      showToast({
        type: 'error',
        title: 'Copy Failed',
        message: 'Unable to copy link. Please copy the URL from your browser.',
      });
    }
  };

  const handleCopyContact = async (field, value, label) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedContact(field);
      showToast({
        type: 'success',
        title: `${label} Copied`,
        message: `${value} copied to your clipboard.`,
      });
      setTimeout(() => setCopiedContact(null), 2000);
    } catch {
      showToast({
        type: 'error',
        title: 'Copy Failed',
        message: `Unable to copy ${label.toLowerCase()}.`,
      });
    }
  };

  const scrollToReviews = () => {
    reviewsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const fullHotlineText = [spot.contact_phone, spot.contact_secondary]
    .filter(Boolean)
    .join(' / ');

  return (
    <div className="min-h-screen bg-[#F6F8FB] pb-20">
      {/* Top Back Button Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-5 pb-4">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200/90 text-xs sm:text-sm font-semibold text-[#0A2E52] hover:bg-[#EEF4F9] hover:border-[#0A2E52]/30 shadow-2xs transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Unified Hero Card (6-Col Gallery Left + 6-Col Specs & Header Actions Right) */}
        <section className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-7 lg:p-9 shadow-2xs mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left 6 Columns: Photo Stage & Thumbnails */}
            <div className="lg:col-span-6">
              {/* Active Photo Stage */}
              <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70">
                <SpotImage
                  src={activePhoto.url}
                  alt={activePhoto.caption}
                  theme={activePhoto.theme}
                  priority
                  className="w-full h-full object-cover transition-all duration-300"
                />

                {/* Bottom Caption & Counter */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-4 sm:p-5 flex items-end justify-between gap-3">
                  <p className="text-xs sm:text-sm font-medium text-white line-clamp-1">
                    {activePhoto.caption}
                  </p>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/55 text-white text-xs font-medium shrink-0">
                    <Images className="w-3.5 h-3.5" />
                    {activePhotoIdx + 1}/{gallery.length}
                  </span>
                </div>

                {/* Prev / Next Gallery Arrows */}
                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevPhoto}
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 text-slate-800 hover:bg-white flex items-center justify-center shadow-md transition-transform hover:scale-105 cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextPhoto}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 text-slate-800 hover:bg-white flex items-center justify-center shadow-md transition-transform hover:scale-105 cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnail Strip */}
              {gallery.length > 1 && (
                <div className="grid grid-cols-4 gap-3 mt-3">
                  {gallery.map((item, idx) => {
                    const isSelected = idx === activePhotoIdx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActivePhotoIdx(idx)}
                        aria-label={`View photo ${idx + 1}: ${item.caption}`}
                        title={item.caption}
                        className={`group relative aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 transition-all cursor-pointer ${
                          isSelected
                            ? 'ring-2 ring-[#0A2E52] ring-offset-2 opacity-100'
                            : 'opacity-70 hover:opacity-100 border border-slate-200'
                        }`}
                      >
                        <SpotImage
                          src={item.url}
                          alt={item.caption}
                          theme={item.theme}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right 6 Columns: Title + Save/Share Header, Rating Metrics, Fee Banner & Specs */}
            <div className="lg:col-span-6 flex flex-col">
              {/* Header Row: Category Tag & Spot Name (Left) + Save & Share Buttons (Right) */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <span className="inline-block mb-2 px-2.5 py-0.5 rounded bg-[#0A2E52] text-white text-[11px] font-bold uppercase tracking-wider">
                    {spot.category}
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#0A2E52] leading-tight tracking-tight">
                    {spot.name}
                  </h1>
                </div>

                {/* Compact Save & Share Action Controls */}
                <div className="shrink-0 flex items-center gap-2 sm:pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleSave(spot.spot_id)}
                    aria-label={isSaved ? 'Remove from saved spots' : 'Save spot'}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      isSaved
                        ? 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100/70'
                        : 'bg-[#EEF4F9] border-[#0A2E52]/20 text-[#0A2E52] hover:bg-[#E1ECF7]'
                    }`}
                  >
                    <Bookmark
                      className="w-4 h-4"
                      fill={isSaved ? 'currentColor' : 'none'}
                    />
                    <span>{isSaved ? 'Saved' : 'Save'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyShare}
                    title="Copy destination link"
                    aria-label="Share destination"
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      copiedLink
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-[#0A2E52]/40 hover:text-[#0A2E52]'
                    }`}
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4" />
                        <span>Share</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Metrics Bar: Rating | Reviews | Status */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3.5 text-sm">
                <button
                  type="button"
                  onClick={scrollToReviews}
                  className="inline-flex items-center gap-2 cursor-pointer group"
                >
                  <span className="font-bold text-[#0A2E52] underline decoration-[#0A2E52]/40 underline-offset-4 group-hover:text-[#1D5B96]">
                    {ratingSummary.average.toFixed(1)}
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= Math.round(ratingSummary.average)
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-200 fill-slate-200'
                        }`}
                      />
                    ))}
                  </span>
                </button>

                <span className="text-slate-200">|</span>

                <button
                  type="button"
                  onClick={scrollToReviews}
                  className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#0A2E52] cursor-pointer"
                >
                  <span className="font-bold text-slate-800 underline decoration-slate-300 underline-offset-4">
                    {ratingSummary.count}
                  </span>
                  <span>{ratingSummary.count === 1 ? 'Review' : 'Reviews'}</span>
                </button>

                <span className="text-slate-200">|</span>

                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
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

              {/* Temporary Closure Notice (Shown when Admin sets status to Closed) */}
              {!isOpen && (
                <div className="mt-4 rounded-xl bg-red-50/90 border border-red-200 px-4 py-3.5 flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-red-700">
                      Temporarily Closed to Visitors
                    </p>
                    <p className="text-xs text-red-600/90 mt-0.5 leading-relaxed">
                      {spot.closure_note ||
                        'This destination is currently closed for maintenance or local advisory. Check back for reopening updates.'}
                    </p>
                  </div>
                </div>
              )}

              {/* Highlighted Price / Entrance Fee Box */}
              <div className="mt-5 rounded-xl bg-[#F4F8FC] border border-[#DCE8F5] px-5 py-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#0A2E52] tracking-tight">
                    {primaryFee}
                  </span>
                  {secondaryFeeNote && (
                    <span className="px-2.5 py-1 rounded-md bg-[#0A2E52] text-white text-xs font-semibold">
                      {secondaryFeeNote}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Entrance Fee &amp; Admission Policy
                </p>
              </div>

              {/* Structured Key-Value Rows */}
              <div className="mt-5 pt-5 border-t border-slate-100 space-y-4 text-sm">
                {/* Location */}
                <div className="flex items-start gap-4">
                  <span className="w-30 sm:w-34 shrink-0 text-slate-400 font-medium pt-0.5">
                    Location
                  </span>
                  <div className="text-slate-700">
                    <p className="font-medium text-slate-800 inline-flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#1D5B96] shrink-0 mt-0.5" />
                      <span>{spot.address}</span>
                    </p>
                    {spot.barangay && (
                      <p className="text-xs text-slate-500 mt-1 pl-6">
                        Barangay {spot.barangay}, Pasig City
                      </p>
                    )}
                  </div>
                </div>

                {/* Operating Hours */}
                <div className="flex items-start gap-4">
                  <span className="w-30 sm:w-34 shrink-0 text-slate-400 font-medium pt-0.5">
                    Operating Hours
                  </span>
                  <div className="text-slate-700 inline-flex items-center gap-2 font-medium">
                    <Clock className="w-4 h-4 text-[#1D5B96] shrink-0" />
                    <span>{spot.operating_hours}</span>
                  </div>
                </div>

                {/* Nearest Ferry */}
                <div className="flex items-start gap-4">
                  <span className="w-30 sm:w-34 shrink-0 text-slate-400 font-medium pt-0.5">
                    Pasig Ferry
                  </span>
                  <div className="text-slate-700">
                    <p className="font-medium text-slate-800 inline-flex items-center gap-2">
                      <Ship className="w-4 h-4 text-[#1D5B96] shrink-0" />
                      <span>
                        {hasFerry
                          ? `${spot.nearest_ferry_station} (Free Ride w/ Valid ID)`
                          : 'Not directly accessible by ferry'}
                      </span>
                    </p>
                    {hasFerry && spot.ferry_distance_note && (
                      <p className="text-xs text-slate-500 mt-1 pl-6 leading-relaxed">
                        {spot.ferry_distance_note}
                      </p>
                    )}
                  </div>
                </div>

                {/* Highlights / Attractions Chips */}
                {spot.highlights?.length > 0 && (
                  <div className="flex items-start gap-4 pt-1">
                    <span className="w-30 sm:w-34 shrink-0 text-slate-400 font-medium pt-1.5">
                      Attractions
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {spot.highlights.map((item, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 rounded-lg border border-slate-200 bg-[#F8FAFC] text-xs font-medium text-slate-700"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Report Outdated Info Footer Action */}
                <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">
                    Notice changed fares, hours, or schedules?
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsReportSpotOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] hover:bg-amber-50/80 hover:border-amber-300 text-xs font-semibold text-slate-600 hover:text-amber-800 transition-colors cursor-pointer shrink-0"
                  >
                    <Flag className="w-3.5 h-3.5 text-amber-600" />
                    <span>Report Outdated Info</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Side-by-Side Row: Destination Overview (Left) + Paano Pumunta (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Left 6 Columns: Destination Overview, Tips & Contact Card */}
          <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs space-y-6">
            <div>
              <div className="px-3.5 py-2 rounded-lg bg-[#F8FAFC] border border-slate-100 mb-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#0A2E52]">
                  Destination Overview
                </h2>
              </div>
              <p className="text-base sm:text-lg font-semibold text-slate-800 mb-2">
                {spot.tagline || `About ${spot.name}`}
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                {spot.description}
              </p>
            </div>

            {/* Good to know before you go */}
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-5">
              <h3 className="text-sm font-bold text-[#0A2E52] mb-3">
                Good to know before you go
              </h3>
              <ul className="space-y-2.5">
                {getGoodToKnowTips(spot).map((tip, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600"
                  >
                    <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact & Park Inquiries */}
            {(spot.contact_phone || spot.contact_email || spot.contact_facebook) && (
              <div className="pt-5 border-t border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3.5">
                  Contact &amp; Inquiries
                </h3>
                <div className="grid grid-cols-1 gap-3">
                  {spot.contact_phone && (
                    <div className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0">
                          <Phone className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-slate-400">
                            Inquiry Hotline
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs sm:text-sm font-semibold text-[#0A2E52] leading-snug break-words">
                            <a
                              href={`tel:${spot.contact_phone.replace(/[^+\d]/g, '')}`}
                              className="hover:text-[#1D5B96] hover:underline"
                            >
                              {spot.contact_phone}
                            </a>
                            {spot.contact_secondary && (
                              <>
                                <span className="text-slate-300">/</span>
                                <a
                                  href={`tel:${spot.contact_secondary.replace(/[^+\d]/g, '')}`}
                                  className="hover:text-[#1D5B96] hover:underline"
                                >
                                  {spot.contact_secondary}
                                </a>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopyContact('phone', fullHotlineText, 'Inquiry Hotline')
                        }
                        aria-label="Copy inquiry hotline"
                        title="Copy inquiry hotline"
                        className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-[#0A2E52] hover:bg-white border border-transparent hover:border-slate-200 transition-colors cursor-pointer"
                      >
                        {copiedContact === 'phone' ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  )}

                  {spot.contact_email && (
                    <div className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0">
                          <Mail className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-slate-400">
                            Official Email
                          </p>
                          <a
                            href={`mailto:${spot.contact_email}`}
                            className="block mt-0.5 text-xs sm:text-sm font-semibold text-[#0A2E52] hover:text-[#1D5B96] hover:underline leading-snug break-all"
                          >
                            {spot.contact_email}
                          </a>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopyContact('email', spot.contact_email, 'Official Email')
                        }
                        aria-label="Copy official email"
                        title="Copy official email"
                        className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-[#0A2E52] hover:bg-white border border-transparent hover:border-slate-200 transition-colors cursor-pointer"
                      >
                        {copiedContact === 'email' ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  )}

                  {spot.contact_facebook && (
                    <a
                      href={spot.contact_facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 hover:border-[#0A2E52]/40 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0">
                          <ExternalLink className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-slate-400">
                            Official Facebook Page
                          </p>
                          <p className="mt-0.5 text-xs sm:text-sm font-semibold text-[#0A2E52] leading-snug break-words">
                            {spot.contact_facebook_label || `${spot.name} Official Page`}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#1D5B96] shrink-0">
                        Visit Page →
                      </span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right 6 Columns: Verified Paano Pumunta Card */}
          <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs">
            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#0A2E52]">
                  Paano Pumunta
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Step-by-step commuter directions and typical fares
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified
              </span>
            </div>

            <div className="space-y-4">
              {hasFerry && spot.ferry_guide && (
                <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#0A2E52] text-white flex items-center justify-center shrink-0">
                        <Ship className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-[#0A2E52]">
                          Pasig River Ferry
                        </h3>
                        <p className="text-xs font-medium text-[#1D5B96] mt-0.5">
                          Alight at {spot.nearest_ferry_station}
                        </p>
                        {spot.ferry_distance_note && (
                          <p className="text-xs text-slate-500 mt-0.5">
                            {spot.ferry_distance_note}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200/70 text-emerald-700 text-xs font-semibold shrink-0">
                      {ferryParsed.fare}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {ferryParsed.instructions}
                  </p>

                  <div className="mt-3.5 flex items-start gap-2 rounded-lg bg-white border border-slate-200/70 px-3.5 py-2.5 text-xs text-slate-500">
                    <Info className="w-4 h-4 text-[#1D5B96] mt-0.5 shrink-0" />
                    <span>
                      Bypasses C5 &amp; Ortigas traffic via MMDA Pasig terminals
                      (Maybunga, San Joaquin, Kalawaan, Pinagbuhatan).
                    </span>
                  </div>
                </div>
              )}

              {spot.jeepney_guide && (
                <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0">
                        <Bus className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-[#0A2E52]">
                          Jeepney &amp; Tricycle
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Via Pasig Palengke &amp; MRT Shaw Crossing hubs
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[#0A2E52] text-xs font-semibold shrink-0">
                      Est. {jeepneyParsed.fare}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {jeepneyParsed.instructions}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Commute Planner Card Below */}
        <section id="commute-planner" className="mt-7 scroll-mt-24">
          <CommutePlannerCard spot={spot} user={user} />
        </section>

        {/* Full-Width Tourist Reviews Section */}
        <div ref={reviewsRef} className="scroll-mt-24">
          <TouristReviewsSection
            spot={spot}
            user={user}
            onReviewsChange={handleReviewsChange}
          />
        </div>
      </main>

      {/* Report Outdated Spot Info Modal */}
      <ReportModal
        isOpen={isReportSpotOpen}
        onClose={() => setIsReportSpotOpen(false)}
        mode="spot_info"
        spot={spot}
        user={user}
      />
    </div>
  );
}