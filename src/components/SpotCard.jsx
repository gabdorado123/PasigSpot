import { Link } from 'react-router-dom';
import {
  Bookmark,
  MapPin,
  Ship,
  Bus,
  Clock,
  ArrowRight,
  Star,
} from 'lucide-react';
import SpotImage from './SpotImage';
import { getSpotRatingSummary } from '../data/pasigReviewsData';

export { SpotCardSkeleton } from './LoadingPrimitives';

export default function SpotCard({ spot, isSaved, onToggleSave }) {
  const isOpen = spot.status === 'Open';
  const hasFerry = Number(spot.is_ferry_accessible) === 1;
  const ratingSummary = getSpotRatingSummary(spot.spot_id);

  return (
    <article className="h-full bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col hover:shadow-md hover:border-slate-300/90 transition-all duration-200">
      {/* Cover Photo Frame */}
      <div className="relative h-60 sm:h-64 w-full bg-slate-100 overflow-hidden shrink-0">
        <Link to={`/spots/${spot.spot_id}`} className="block w-full h-full">
          <SpotImage
            spot={spot}
            theme={spot.gallery?.[0]?.theme || 'park'}
            className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-[1.03]"
          />
        </Link>

        <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-lg text-xs font-semibold bg-white/95 text-[#0A2E52] shadow-2xs pointer-events-none">
          {spot.category}
        </span>

        <button
          type="button"
          onClick={() => onToggleSave(spot.spot_id)}
          aria-label={isSaved ? 'Remove from saved spots' : 'Save spot'}
          title={isSaved ? 'Saved to shortlist' : 'Save to shortlist'}
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-xl bg-white/95 border border-slate-200/70 flex items-center justify-center shadow-2xs hover:bg-white transition-colors cursor-pointer"
        >
          <Bookmark
            className={`w-4 h-4 ${
              isSaved ? 'text-[#0A2E52] fill-[#0A2E52]' : 'text-slate-600'
            }`}
          />
        </button>
      </div>

      {/* Card Body */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        {/* Title & Status Badge Row */}
        <div className="flex items-start justify-between gap-3 mb-1.5">
          <Link
            to={`/spots/${spot.spot_id}`}
            className="text-lg sm:text-xl font-bold text-[#0A2E52] leading-snug line-clamp-1 hover:underline"
            title={spot.name}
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

        {/* Visitor Rating Row */}
        <div className="flex items-center gap-1.5 text-xs sm:text-sm mb-3">
          <div
            className="inline-flex items-center gap-0.5"
            aria-label={`${ratingSummary.average.toFixed(1)} out of 5 stars`}
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-3.5 h-3.5 ${
                  star <= Math.round(ratingSummary.average)
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-slate-200 fill-slate-200'
                }`}
              />
            ))}
          </div>
          <span className="font-bold text-[#0A2E52]">
            {ratingSummary.average.toFixed(1)}
          </span>
          <span className="text-slate-300">&bull;</span>
          <span className="text-slate-500">
            {ratingSummary.count}{' '}
            {ratingSummary.count === 1 ? 'review' : 'reviews'}
          </span>
        </div>

        {/* Concise Description */}
        <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 mb-4">
          {spot.description || spot.tagline}
        </p>

        {/* Barangay & Operating Hours */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-[13px] font-medium text-slate-500 mb-4">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            Brgy. {spot.barangay}
          </span>

          {spot.operating_hours && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              {spot.operating_hours}
            </span>
          )}
        </div>

        {/* Primary Commuter Transit Tag */}
        <div className="mb-5">
          {hasFerry && spot.nearest_ferry_station ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-[#EEF4F9] text-[#0A2E52]">
              <Ship className="w-3.5 h-3.5 text-[#1D5B96] shrink-0" />
              Ferry: {spot.nearest_ferry_station}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700">
              <Bus className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              Jeepney / Tricycle Route
            </span>
          )}
        </div>

        {/* Pinned Bottom Footer */}
        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-slate-400 leading-none mb-1">
              Entrance fee
            </p>
            <p className="text-base font-bold text-slate-900 truncate">
              {spot.entrance_fee_label ||
                (Number(spot.entrance_fee) === 0
                  ? 'Free'
                  : `₱${Number(spot.entrance_fee).toFixed(2)}`)}
            </p>
          </div>

          <Link
            to={`/spots/${spot.spot_id}`}
            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EEF4F9] hover:bg-[#0A2E52] text-xs sm:text-sm font-semibold text-[#0A2E52] hover:text-white transition-colors"
          >
            View Details <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}