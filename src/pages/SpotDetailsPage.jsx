import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Clock,
  Flag,
  Link2,
  Mail,
  MapPin,
  Phone,
  Star,
} from 'lucide-react';
import ReportModal from '../components/ReportModal';
import SpotImage from '../components/SpotImage';
import SpotImageGallery from '../components/SpotImageGallery';
import TouristReviewsSection from '../components/TouristReviewsSection';
import { usePasigSpots } from '../data/pasigSpotsStore';

function InfoCard({ label, children }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
      <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="text-sm font-bold text-[#0A2E52]">{children}</p>
    </div>
  );
}

export default function SpotDetailsPage({
  savedIds = [],
  onToggleSave,
  onRequestRemove,
  user,
}) {
  const { id } = useParams();
  const { spots, error } = usePasigSpots();
  const [reportOpen, setReportOpen] = useState(false);
  const spot = spots.find((item) => item.spot_id === Number(id));

  if (!spot && !error && spots.length === 0) {
    return (
      <main className="min-h-[60vh] px-4 py-16 text-center text-sm text-slate-500">
        Loading tourist spot details…
      </main>
    );
  }

  if (!spot) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <h1 className="mb-2 text-2xl font-bold text-[#0A2E52]">
          {error ? 'Unable to load tourist spots' : 'Tourist spot not found'}
        </h1>
        <p role={error ? 'alert' : undefined} className="mb-5 text-sm text-slate-500">
          {error || 'This spot may have been removed from the directory.'}
        </p>
        <Link
          to="/explore"
          className="rounded-xl bg-[#0A2E52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#07213C]"
        >
          Back to directory
        </Link>
      </main>
    );
  }

  const isSaved = savedIds.includes(spot.spot_id);

  return (
    <main className="min-h-screen bg-[#F6F8FB] px-4 pb-16 pt-6 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/explore"
          className="mb-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-[#0A2E52] hover:bg-[#EEF4F9]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to directory
        </Link>

        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {spot.image_url && (
            <div className="h-64 bg-slate-100 sm:h-80">
              <SpotImage
                src={spot.image_url}
                alt={spot.name}
                priority
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="p-5 sm:p-8">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-wide text-[#1D5B96]">
                  {spot.category}
                </p>
                <h1 className="text-2xl font-bold tracking-tight text-[#0A2E52] sm:text-3xl">
                  {spot.name}
                </h1>
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-slate-500">
                  <MapPin className="h-4 w-4" />
                  {spot.address || `Barangay ${spot.barangay}, Pasig City`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    isSaved
                      ? onRequestRemove?.(spot)
                      : onToggleSave?.(spot.spot_id, spot)
                  }
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold ${
                    isSaved
                      ? 'border-[#0A2E52] bg-[#EEF4F9] text-[#0A2E52]'
                      : 'border-slate-200 bg-white text-[#0A2E52] hover:bg-slate-50'
                  }`}
                >
                  <Bookmark
                    className={`h-4 w-4 ${isSaved ? 'fill-[#0A2E52]' : ''}`}
                  />
                  {isSaved ? 'Saved' : 'Save spot'}
                </button>
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-100"
                >
                  <Flag className="h-4 w-4" />
                  Report information
                </button>
              </div>
            </div>

            <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <InfoCard label="Entrance fee">
                {spot.entrance_fee == null
                  ? 'Not listed'
                  : Number(spot.entrance_fee) > 0
                    ? `₱${Number(spot.entrance_fee).toFixed(2)}`
                    : 'Free'}
              </InfoCard>
              <InfoCard label="Operating hours">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  {spot.operating_hours || 'Not listed'}
                </span>
              </InfoCard>
              <InfoCard label="Current status">
                <span
                  className={
                    spot.status === 'Open'
                      ? 'text-emerald-700'
                      : spot.status === 'Closed'
                        ? 'text-red-600'
                        : 'text-amber-700'
                  }
                >
                  {spot.status}
                </span>
              </InfoCard>
              <InfoCard label="Visitor rating">
                <span className="inline-flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {Number(spot.average_rating || 0).toFixed(1)}
                  <span className="font-normal text-slate-500">
                    ({Number(spot.review_count || 0)} reviews)
                  </span>
                </span>
              </InfoCard>
            </div>

            {spot.status === 'Closed' && spot.closed_reason && (
              <p className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                <span className="font-semibold">Closure reason:</span>{' '}
                {spot.closed_reason}
              </p>
            )}
            {spot.status === 'Unverified' && (
              <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                Current operating status has not been verified. Please confirm
                details with the venue before visiting.
              </p>
            )}

            <section>
              <h2 className="mb-2 text-lg font-bold text-[#0A2E52]">
                About this spot
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {spot.description || 'No description has been added yet.'}
              </p>
            </section>

            {(spot.contact_phone || spot.contact_email || spot.facebook_url) && (
              <section className="mt-6 border-t border-slate-100 pt-5">
                <h2 className="mb-3 text-lg font-bold text-[#0A2E52]">
                  Contact information
                </h2>
                <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm">
                  {spot.contact_phone && (
                    <a
                      href={`tel:${spot.contact_phone}`}
                      className="inline-flex items-center gap-2 text-[#1D5B96] hover:underline"
                    >
                      <Phone className="h-4 w-4" />
                      {spot.contact_phone}
                    </a>
                  )}
                  {spot.contact_email && (
                    <a
                      href={`mailto:${spot.contact_email}`}
                      className="inline-flex items-center gap-2 text-[#1D5B96] hover:underline"
                    >
                      <Mail className="h-4 w-4" />
                      {spot.contact_email}
                    </a>
                  )}
                  {spot.facebook_url && (
                    <a
                      href={spot.facebook_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-[#1D5B96] hover:underline"
                    >
                      <Link2 className="h-4 w-4" />
                      Facebook page
                    </a>
                  )}
                </div>
              </section>
            )}
          </div>
        </article>

        <SpotImageGallery images={spot.gallery || []} spotName={spot.name} />

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
          <TouristReviewsSection spot={spot} user={user} />
        </section>
      </div>

      <ReportModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        mode="spot_info"
        spot={spot}
        user={user}
      />
    </main>
  );
}
