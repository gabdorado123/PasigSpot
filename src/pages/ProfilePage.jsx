import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Bookmark,
  MessageSquare,
  MapPin,
  Ship,
  Bus,
  Star,
  Trash2,
  ArrowRight,
  Play,
  Camera,
  ShieldCheck,
  Building2,
  Flag,
  Compass,
} from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import { useToast } from '../context/useToast';
import { usePasigSpots } from '../data/pasigSpotsStore';
import {
  getAllUserPostedReviews,
  getAllReviewsForAdmin,
  deleteSpotReview,
} from '../data/pasigReviewsData';

function StarRow({ rating }) {
  const rounded = Math.round(rating);
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-3.5 h-3.5 ${
            star <= rounded
              ? 'text-amber-400 fill-amber-400'
              : 'text-slate-200 fill-slate-200'
          }`}
        />
      ))}
    </div>
  );
}

export default function ProfilePage({ user, savedIds = [], onUpdateUser }) {
  const { showToast } = useToast();
  const spots = usePasigSpots();
  const [allPostedReviews, setAllPostedReviews] = useState(() =>
    getAllUserPostedReviews()
  );
  const [reviewToDelete, setReviewToDelete] = useState(null);

  useEffect(() => {
    if (!user) return;
    const syncReviews = () => setAllPostedReviews(getAllUserPostedReviews());
    syncReviews();
    window.addEventListener('pasigspot:reviews-updated', syncReviews);
    window.addEventListener('storage', syncReviews);
    return () => {
      window.removeEventListener('pasigspot:reviews-updated', syncReviews);
      window.removeEventListener('storage', syncReviews);
    };
  }, [user]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const isAdmin = user.role === 'Admin';
  const displayName = (user.full_name || user.name || '').trim();
  const email = user.email || '';
  const currentUserId = user.user_id ?? user.id ?? user.email ?? null;
  const parts = displayName.split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : (displayName || email || 'U').slice(0, 2).toUpperCase();

  // Filter user-posted reviews to those authored by the current account
  const userReviews = allPostedReviews.filter((review) => {
    if (review.userId) return review.userId === currentUserId;
    return review.author === displayName;
  });

  const savedCount = savedIds.length;
  const preferredTransit = user.preferredTransit || 'Pasig River Ferry';
  const defaultOrigin = user.defaultOrigin || 'Not set';

  // Admin directory stats
  const totalSpotsCount = spots.length;
  const openSpotsCount = spots.filter((s) => s.status === 'Open').length;
  const closedSpotsCount = totalSpotsCount - openSpotsCount;
  const totalDirectoryReviews = isAdmin
    ? getAllReviewsForAdmin(spots).length
    : 0;

  const handleRemoveAvatar = () => {
    const updatedUser = { ...user, avatar: '' };
    try {
      localStorage.setItem('pasigspot_user', JSON.stringify(updatedUser));
    } catch {
      // Ignore storage errors
    }
    onUpdateUser?.(updatedUser);
    showToast({
      type: 'info',
      title: 'Profile photo removed',
      message: 'Your avatar has been reset to your initials.',
    });
  };

  const handleConfirmDeleteReview = () => {
    if (!reviewToDelete) return;
    const removedSpotName = reviewToDelete.spotName;
    deleteSpotReview(reviewToDelete.spotId, reviewToDelete.id);
    setAllPostedReviews(getAllUserPostedReviews());
    setReviewToDelete(null);
    showToast({
      type: 'info',
      title: 'Review deleted',
      message: `Your review for ${removedSpotName} has been removed.`,
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 space-y-6">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0A2E52] tracking-tight">
              {isAdmin ? 'Admin Profile' : 'My Profile'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {isAdmin
                ? 'Your PasigSpot administrator identity and directory overview.'
                : 'Your PasigSpot commuter profile and activity.'}
            </p>
          </div>

          {isAdmin && (
            <Link
              to="/settings"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#0A2E52]/35 text-xs font-semibold text-[#0A2E52] shadow-2xs transition-colors"
            >
              <span>Edit Admin Settings</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {/* Identity & Summary Card */}
        <section className="bg-white rounded-xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-4">
              {/* Circular Avatar -> Opens Preview & Crop Page */}
              <Link
                to="/profile/avatar"
                state={{ from: '/profile' }}
                title="Upload & crop profile photo"
                aria-label="Upload and crop profile photo"
                className="relative shrink-0 group"
              >
                <div className="w-16 h-16 rounded-full overflow-hidden bg-[#0A2E52] text-white text-xl font-bold flex items-center justify-center ring-2 ring-slate-100">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}

                  <span className="absolute inset-0 rounded-full bg-slate-950/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Camera className="w-5 h-5 text-white" />
                  </span>
                </div>

                <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-white border border-slate-200 shadow-xs text-[#0A2E52] flex items-center justify-center">
                  <Camera className="w-3.5 h-3.5" />
                </span>
              </Link>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0A2E52] truncate">
                    {displayName}
                  </h2>
                  {isAdmin && (
                    <span className="px-2 py-0.5 rounded-md bg-[#EEF4F9] text-[#0A2E52] text-[10px] font-bold uppercase tracking-wider">
                      Admin
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-500 truncate mt-0.5">
                  {email}
                </p>

                {user.avatar && (
                  <div className="mt-1.5">
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="text-xs font-medium text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      Remove photo
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Compact Activity / Directory Counters */}
            {isAdmin ? (
              <div className="grid grid-cols-2 gap-3 sm:min-w-[260px]">
                <Link
                  to="/admin"
                  className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 hover:border-[#0A2E52]/35 px-4 py-3 transition-colors"
                >
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-[#1D5B96]" />
                    <span>Active Spots</span>
                  </div>
                  <p className="text-xl font-bold text-[#0A2E52] mt-1">
                    {totalSpotsCount}
                  </p>
                </Link>

                <Link
                  to="/admin"
                  className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 hover:border-[#0A2E52]/35 px-4 py-3 transition-colors"
                >
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <MessageSquare className="w-3.5 h-3.5 text-[#1D5B96]" />
                    <span>All Reviews</span>
                  </div>
                  <p className="text-xl font-bold text-[#0A2E52] mt-1">
                    {totalDirectoryReviews}
                  </p>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:min-w-[250px]">
                <Link
                  to="/saved"
                  className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 hover:border-[#0A2E52]/35 px-4 py-3 transition-colors"
                >
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Bookmark className="w-3.5 h-3.5 text-[#1D5B96]" />
                    <span>Saved Spots</span>
                  </div>
                  <p className="text-xl font-bold text-[#0A2E52] mt-1">
                    {savedCount}
                  </p>
                </Link>

                <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 px-4 py-3">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <MessageSquare className="w-3.5 h-3.5 text-[#1D5B96]" />
                    <span>Reviews</span>
                  </div>
                  <p className="text-xl font-bold text-[#0A2E52] mt-1">
                    {userReviews.length}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Role / Commute Preferences Readout */}
          {isAdmin ? (
            <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                <div className="w-9 h-9 rounded-lg bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate-400">
                    Role &amp; Access Level
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-[#0A2E52] mt-0.5 truncate">
                    Pasig City Tourism Administrator
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                <div className="w-9 h-9 rounded-lg bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate-400">
                    Directory Status
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-[#0A2E52] mt-0.5 truncate">
                    {openSpotsCount} Open &bull; {closedSpotsCount} Closed
                    Destinations
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                <div className="w-9 h-9 rounded-lg bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0">
                  {preferredTransit === 'Pasig River Ferry' ? (
                    <Ship className="w-4 h-4" />
                  ) : (
                    <Bus className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate-400">
                    Preferred Commute Mode
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-[#0A2E52] mt-0.5 truncate">
                    {preferredTransit}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                <div className="w-9 h-9 rounded-lg bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate-400">
                    Default Starting Point
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-[#0A2E52] mt-0.5 truncate">
                    {defaultOrigin}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Bottom Card: Admin Workspace Overview (Admin) vs My Posted Reviews (Commuter) */}
        {isAdmin ? (
          <section className="bg-white rounded-xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-bold text-[#0A2E52]">
                  Administration &amp; Moderation
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Manage Pasig City tourist spots, operating statuses, and
                  visitor reports
                </p>
              </div>

              <Link
                to="/admin"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                <span>Open Admin Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              <div className="py-4 first:pt-1 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0 mt-0.5">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0A2E52]">
                    Tourist Spots &amp; Operating Status
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                    Add new Pasig landmarks, update entrance fees, and publish
                    temporary closure or maintenance advisories.
                  </p>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0 mt-0.5">
                  <Ship className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0A2E52]">
                    Commuter &amp; Pasig Ferry Guides
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                    Verify step-by-step MMDA Pasig River Ferry terminal connections
                    and local jeepney/tricycle routes.
                  </p>
                </div>
              </div>

              <div className="py-4 last:pb-1 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-[#EEF4F9] text-[#0A2E52] flex items-center justify-center shrink-0 mt-0.5">
                  <Flag className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0A2E52]">
                    Reviews &amp; Outdated Info Reports
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                    Review visitor feedback and resolve flagged fare, schedule, or
                    policy updates submitted by commuters.
                  </p>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="bg-white rounded-xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-bold text-[#0A2E52]">
                  My Posted Reviews
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Commute tips and ratings you have shared on destinations
                </p>
              </div>
            </div>

            {userReviews.length === 0 ? (
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 py-10 px-4 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  No reviews posted yet
                </p>
                <p className="text-xs text-slate-500 mt-1 mb-5 max-w-sm mx-auto">
                  Visit any Pasig destination page to rate your experience and
                  share helpful commuter tips.
                </p>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <span>Explore Spots</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {userReviews.map((review) => {
                  const spot = spots.find(
                    (s) => s.spot_id === Number(review.spotId)
                  );
                  const spotName = spot?.name || `Destination #${review.spotId}`;
                  const mediaList = Array.isArray(review.media)
                    ? review.media
                    : [];

                  return (
                    <article
                      key={review.id}
                      className="py-5 first:pt-1 last:pb-1"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <Link
                            to={`/spots/${review.spotId}`}
                            className="text-sm sm:text-base font-bold text-[#0A2E52] hover:text-[#1D5B96] hover:underline"
                          >
                            {spotName}
                          </Link>
                          <div className="flex flex-wrap items-center gap-2.5 mt-1">
                            <StarRow rating={review.rating} />
                            <span className="text-[11px] text-slate-400">
                              {review.date}
                              {review.editedAt ? ' (Edited)' : ''}
                              {review.commuteMode
                                ? ` • Arrived via ${review.commuteMode}`
                                : ''}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setReviewToDelete({ ...review, spotName })
                          }
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-red-600 hover:bg-red-50/70 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>

                      {review.comment && (
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2.5">
                          {review.comment}
                        </p>
                      )}

                      {mediaList.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {mediaList.map((item, idx) => (
                            <div
                              key={item.id || idx}
                              className="relative w-16 h-16 rounded-lg overflow-hidden bg-slate-900 border border-slate-200"
                            >
                              {item.type === 'image' ? (
                                <img
                                  src={item.url}
                                  alt={item.name || 'Attachment'}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <>
                                  <video
                                    src={item.url}
                                    muted
                                    playsInline
                                    preload="metadata"
                                    className="w-full h-full object-cover opacity-90"
                                  />
                                  <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                                    <Play className="w-3.5 h-3.5 text-white fill-white" />
                                  </span>
                                </>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Delete Review Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(reviewToDelete)}
        title="Delete this review?"
        description={
          reviewToDelete
            ? `Your rating and comment for ${reviewToDelete.spotName} will be permanently removed.`
            : ''
        }
        confirmLabel="Delete review"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDeleteReview}
        onCancel={() => setReviewToDelete(null)}
      />
    </div>
  );
}