import { Link } from 'react-router-dom';
import { Bookmark, MapPin, Ship, Bus, Clock, ArrowRight } from 'lucide-react';
import SpotImage from './SpotImage';

export default function SpotCard({ spot, isSaved, onToggleSave }) {
  const isOpen = spot.status === 'Open';
  const hasFerry = Number(spot.is_ferry_accessible) === 1;

  return (
    <article className="h-full bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col hover:shadow-lg transition-all duration-200">
      {/* Large Cover Photo Frame */}
      <div className="relative h-80 w-full bg-slate-100 overflow-hidden shrink-0">
        <Link to={`/spots/${spot.spot_id}`} className="block w-full h-full">
          <SpotImage
            spot={spot}
            theme={spot.gallery?.[0]?.theme || 'park'}
            className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-[1.03]"
          />
        </Link>

        <span className="absolute top-4 left-4 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-white/95 text-slate-800 shadow-xs pointer-events-none">
          {spot.category}
        </span>

        <button
          type="button"
          onClick={() => onToggleSave(spot.spot_id)}
          aria-label={isSaved ? 'Remove from saved spots' : 'Save spot'}
          className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/95 flex items-center justify-center shadow-xs hover:scale-105 transition-transform cursor-pointer"
        >
          <Bookmark
            className={`w-5 h-5 ${
              isSaved ? 'text-[#0A2E52] fill-[#0A2E52]' : 'text-slate-600'
            }`}
          />
        </button>
      </div>

      {/* Spacious Card Body */}
      <div className="p-7 sm:p-8 flex-1 flex flex-col">
        {/* Title & Status Pill Row */}
        <div className="flex items-start justify-between gap-4 mb-3">
          <Link
            to={`/spots/${spot.spot_id}`}
            className="text-xl sm:text-2xl font-bold text-[#0A2E52] leading-snug line-clamp-1 hover:underline"
            title={spot.name}
          >
            {spot.name}
          </Link>

          <span
            className={`shrink-0 px-3.5 py-1 rounded-lg text-xs sm:text-sm font-semibold ${
              isOpen
                ? 'bg-[#EBF5FF] text-[#1D5B96]'
                : 'bg-red-50 text-red-600'
            }`}
          >
            {spot.status}
          </span>
        </div>

        {/* Larger 3-Line Description */}
        <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed line-clamp-3 min-h-[4.875rem] mb-5">
          {spot.description || spot.tagline}
        </p>

        {/* Barangay & Operating Hours Row */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-slate-500 mb-5">
          <span className="inline-flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
            Brgy. {spot.barangay}
          </span>

          {spot.operating_hours && (
            <span className="inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
              {spot.operating_hours}
            </span>
          )}
        </div>

 {/* Primary Commuter Transit Badge */}
        <div className="mb-5">
          {Number(spot.is_ferry_accessible) === 1 && spot.nearest_ferry_station ? (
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
        <div className="mt-auto pt-5 border-t border-slate-100 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-400 leading-none mb-1.5">
              Entrance fee
            </p>
            <p className="text-lg font-bold text-slate-900 truncate">
              {spot.entrance_fee_label ||
                (Number(spot.entrance_fee) === 0
                  ? 'Free'
                  : `₱${Number(spot.entrance_fee).toFixed(2)}`)}
            </p>
          </div>

          <Link
            to={`/spots/${spot.spot_id}`}
            className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EEF4F9] hover:bg-[#0A2E52] text-sm font-semibold text-[#0A2E52] hover:text-white transition-colors"
          >
            View Details <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}