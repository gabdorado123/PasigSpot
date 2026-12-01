import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Star,
  ThumbsUp,
  MessageSquarePlus,
  Send,
  Camera,
  Video,
  X,
  Play,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Pencil,
  Flag,
} from 'lucide-react';
import {
  getSpotReviews,
  addSpotReview,
  updateSpotReview,
  deleteSpotReview,
  getSpotRatingSummary,
} from '../data/pasigReviewsData';
import { getConfiguredNetworkDelay } from '../data/pasigSpotsStore';
import ConfirmModal from './ConfirmModal';
import ReportModal from './ReportModal';
import { Spinner } from './LoadingPrimitives';
import { useToast } from '../context/useToast';

const COMMUTE_MODES = [
  'Pasig River Ferry',
  'Jeepney / Tricycle',
  'UV Express / Bus',
  'Walking / Private Vehicle',
];

const MAX_ATTACHMENTS = 4;
const MAX_VIDEO_BYTES = 25 * 1024 * 1024; // 25 MB limit
const PERSISTABLE_VIDEO_BYTES = 2.5 * 1024 * 1024; // <= 2.5 MB persists in localStorage

function StarRow({ rating, size = 'w-4 h-4' }) {
  const rounded = Math.round(rating);
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size} ${
            star <= rounded
              ? 'text-amber-400 fill-amber-400'
              : 'text-slate-200 fill-slate-200'
          }`}
        />
      ))}
    </div>
  );
}

function formatNow() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function compressImageToDataUrl(file, maxDimension = 1024, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function TouristReviewsSection({ spot, user, onReviewsChange }) {
  const { showToast } = useToast();
  const spotId = spot?.spot_id;
  const [reviews, setReviews] = useState(() =>
    spotId ? getSpotReviews(spotId) : []
  );
  const [activeFilter, setActiveFilter] = useState('all');
  const [helpfulIds, setHelpfulIds] = useState([]);

  // Write a Review state
  const [showForm, setShowForm] = useState(false);
  const [draftRating, setDraftRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [draftName, setDraftName] = useState(user?.full_name || '');
  const [draftCommute, setDraftCommute] = useState(
    Number(spot?.is_ferry_accessible) === 1
      ? 'Pasig River Ferry'
      : 'Jeepney / Tricycle'
  );
  const [draftComment, setDraftComment] = useState('');
  const [draftMedia, setDraftMedia] = useState([]);
  const [uploadError, setUploadError] = useState('');
  const [isProcessingMedia, setIsProcessingMedia] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  // Edit Review Modal state
  const [editingReview, setEditingReview] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editHoverRating, setEditHoverRating] = useState(0);
  const [editCommute, setEditCommute] = useState('Pasig River Ferry');
  const [editComment, setEditComment] = useState('');
  const [editMedia, setEditMedia] = useState([]);
  const [editUploadError, setEditUploadError] = useState('');
  const [isProcessingEditMedia, setIsProcessingEditMedia] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Report Review Modal state
  const [reviewToReport, setReviewToReport] = useState(null);

  // Confirmation modal states
  const [reviewToDelete, setReviewToDelete] = useState(null);
  const [showDiscardDraftModal, setShowDiscardDraftModal] = useState(false);

  // Lightbox viewer state
  const [lightbox, setLightbox] = useState(null); // { items: [], index: 0 }

  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const editImageInputRef = useRef(null);
  const editVideoInputRef = useRef(null);

  useEffect(() => {
    if (user?.full_name) {
      setDraftName(user.full_name);
    }
  }, [user?.full_name]);

  useEffect(() => {
    if (!spotId) return;
    setReviews(getSpotReviews(spotId));
    setActiveFilter('all');
    setShowForm(false);
    setDraftMedia([]);
    setUploadError('');
    setIsSubmittingReview(false);
    setSubmittedNotice(false);
    setEditingReview(null);
    setIsSavingEdit(false);
    setReviewToReport(null);
    setReviewToDelete(null);
    setShowDiscardDraftModal(false);
    setLightbox(null);
  }, [spotId]);

  useEffect(() => {
    if (!editingReview && !lightbox) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (lightbox) setLightbox(null);
        else if (editingReview && !isSavingEdit) handleCloseEditModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingReview, editMedia, lightbox, isSavingEdit]);

  const summary = useMemo(
    () =>
      spotId
        ? getSpotRatingSummary(spotId)
        : {
            average: 0,
            count: 0,
            countsByStar: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
            withCommentsCount: 0,
            withMediaCount: 0,
          },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [spotId, reviews]
  );

  const filteredReviews = useMemo(() => {
    if (activeFilter === 'all') return reviews;
    if (activeFilter === 'comments') {
      return reviews.filter((r) => r.comment && r.comment.trim().length > 0);
    }
    if (activeFilter === 'media') {
      return reviews.filter((r) => Array.isArray(r.media) && r.media.length > 0);
    }
    const targetStar = Number(activeFilter);
    return reviews.filter((r) => Number(r.rating) === targetStar);
  }, [reviews, activeFilter]);

  if (!spot) return null;

  const currentUserId = user?.user_id ?? user?.id ?? user?.email ?? null;

  const checkIsOwnReview = (review) => {
    if (!String(review.id).startsWith('user-')) return false;
    if (user) {
      if (review.userId) return review.userId === currentUserId;
      return review.author === user.full_name;
    }
    return !review.userId;
  };

  const toggleHelpful = (reviewId) => {
    setHelpfulIds((prev) =>
      prev.includes(reviewId)
        ? prev.filter((id) => id !== reviewId)
        : [...prev, reviewId]
    );
  };

  const handleToggleForm = () => {
    if (isSubmittingReview) return;
    const hasUnsavedDraft =
      showForm && (draftComment.trim().length > 0 || draftMedia.length > 0);

    if (hasUnsavedDraft) {
      setShowDiscardDraftModal(true);
      return;
    }

    setShowForm((prev) => !prev);
  };

  const handleConfirmDiscardDraft = () => {
    draftMedia.forEach((item) => {
      if (item?.url?.startsWith('blob:')) {
        URL.revokeObjectURL(item.url);
      }
    });
    setDraftComment('');
    setDraftMedia([]);
    setDraftRating(5);
    setUploadError('');
    setShowDiscardDraftModal(false);
    setShowForm(false);
  };

  const handleConfirmDeleteReview = () => {
    if (!reviewToDelete) return;
    const updated = deleteSpotReview(spot.spot_id, reviewToDelete.id);
    setReviews(updated);
    onReviewsChange?.(updated);
    setReviewToDelete(null);
    showToast({
      type: 'info',
      title: 'Review deleted',
      message: 'Your review has been removed.',
    });
  };

  const processSelectedFiles = async (files, currentMedia, setError) => {
    setError('');
    const remainingSlots = MAX_ATTACHMENTS - currentMedia.length;
    if (remainingSlots <= 0) {
      setError(`You can attach up to ${MAX_ATTACHMENTS} photos or videos per review.`);
      return [];
    }

    const selected = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      setError(
        `Only the first ${remainingSlots} file(s) were added (max ${MAX_ATTACHMENTS}).`
      );
    }

    const processed = [];
    for (const file of selected) {
      if (file.type.startsWith('image/')) {
        const dataUrl = await compressImageToDataUrl(file);
        processed.push({
          id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          type: 'image',
          name: file.name,
          url: dataUrl,
        });
      } else if (file.type.startsWith('video/')) {
        if (file.size > MAX_VIDEO_BYTES) {
          setError(`"${file.name}" exceeds the 25 MB video size limit.`);
          continue;
        }
        const url =
          file.size <= PERSISTABLE_VIDEO_BYTES
            ? await readFileAsDataUrl(file)
            : URL.createObjectURL(file);

        processed.push({
          id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          type: 'video',
          name: file.name,
          url,
        });
      } else {
        setError(`"${file.name}" is not a supported image or video file.`);
      }
    }
    return processed;
  };

  const handleFilesSelected = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (files.length === 0) return;

    setIsProcessingMedia(true);
    try {
      const processed = await processSelectedFiles(
        files,
        draftMedia,
        setUploadError
      );
      if (processed.length > 0) {
        setDraftMedia((prev) => [...prev, ...processed]);
      }
    } catch {
      setUploadError(
        'Could not process one of the selected files. Please try another.'
      );
    } finally {
      setIsProcessingMedia(false);
    }
  };

  const removeDraftMedia = (mediaId) => {
    setDraftMedia((prev) => {
      const target = prev.find((m) => m.id === mediaId);
      if (target?.url?.startsWith('blob:')) {
        URL.revokeObjectURL(target.url);
      }
      return prev.filter((m) => m.id !== mediaId);
    });
  };

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (isSubmittingReview || isProcessingMedia) return;

    setIsSubmittingReview(true);
    const submitDelay = Math.max(400, Math.min(getConfiguredNetworkDelay(), 2200));

    setTimeout(() => {
      const authorName = (user?.full_name || draftName).trim() || 'Pasig Visitor';
      const parts = authorName.split(/\s+/).filter(Boolean);
      const initials =
        parts.length >= 2
          ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
          : authorName.slice(0, 2).toUpperCase();

      const newReview = {
        id: `user-${Date.now()}`,
        userId: currentUserId,
        author: authorName,
        initials,
        rating: draftRating,
        date: formatNow(),
        commuteMode: draftCommute,
        comment: draftComment.trim(),
        helpfulCount: 0,
        media: draftMedia,
      };

      const updated = addSpotReview(spot.spot_id, newReview);
      setReviews(updated);
      onReviewsChange?.(updated);
      setDraftComment('');
      setDraftMedia([]);
      setUploadError('');
      setDraftRating(5);
      setIsSubmittingReview(false);
      setShowForm(false);
      setActiveFilter('all');
      setSubmittedNotice(true);
      setTimeout(() => setSubmittedNotice(false), 3500);
    }, submitDelay);
  };

  /* ==================== EDIT REVIEW HANDLERS ==================== */

  const handleOpenEditModal = (review) => {
    setEditingReview(review);
    setEditRating(Number(review.rating) || 5);
    setEditHoverRating(0);
    setEditCommute(review.commuteMode || COMMUTE_MODES[0]);
    setEditComment(review.comment || '');
    setEditMedia(Array.isArray(review.media) ? [...review.media] : []);
    setEditUploadError('');
    setIsSavingEdit(false);
  };

  const handleCloseEditModal = () => {
    if (isSavingEdit) return;
    if (editingReview) {
      const originalUrls = new Set(
        (editingReview.media || []).map((item) => item.url)
      );
      editMedia.forEach((item) => {
        if (item?.url?.startsWith('blob:') && !originalUrls.has(item.url)) {
          URL.revokeObjectURL(item.url);
        }
      });
    }
    setEditingReview(null);
    setEditUploadError('');
  };

  const handleEditFilesSelected = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (files.length === 0) return;

    setIsProcessingEditMedia(true);
    try {
      const processed = await processSelectedFiles(
        files,
        editMedia,
        setEditUploadError
      );
      if (processed.length > 0) {
        setEditMedia((prev) => [...prev, ...processed]);
      }
    } catch {
      setEditUploadError(
        'Could not process one of the selected files. Please try another.'
      );
    } finally {
      setIsProcessingEditMedia(false);
    }
  };

  const removeEditMedia = (mediaId) => {
    setEditMedia((prev) => {
      const target = prev.find((m) => m.id === mediaId);
      const originalUrls = new Set(
        (editingReview?.media || []).map((item) => item.url)
      );
      if (target?.url?.startsWith('blob:') && !originalUrls.has(target.url)) {
        URL.revokeObjectURL(target.url);
      }
      return prev.filter((m) => m.id !== mediaId);
    });
  };

  const handleSaveEditedReview = (e) => {
    e.preventDefault();
    if (!editingReview || isSavingEdit || isProcessingEditMedia) return;

    setIsSavingEdit(true);
    const saveDelay = Math.max(400, Math.min(getConfiguredNetworkDelay(), 2200));

    setTimeout(() => {
      const updated = updateSpotReview(spot.spot_id, editingReview.id, {
        rating: editRating,
        commuteMode: editCommute,
        comment: editComment,
        media: editMedia,
      });

      setReviews(updated);
      onReviewsChange?.(updated);
      setIsSavingEdit(false);
      setEditingReview(null);
      setEditUploadError('');

      showToast({
        type: 'success',
        title: 'Review updated',
        message: 'Your rating, commute mode, and attachments have been saved.',
      });
    }, saveDelay);
  };

  const withMediaCount = reviews.filter(
    (r) => Array.isArray(r.media) && r.media.length > 0
  ).length;

  const filterButtons = [
    { key: 'all', label: `All (${reviews.length})`, count: reviews.length },
    {
      key: '5',
      label: `5 Star (${summary.countsByStar[5]})`,
      count: summary.countsByStar[5],
    },
    {
      key: '4',
      label: `4 Star (${summary.countsByStar[4]})`,
      count: summary.countsByStar[4],
    },
    {
      key: '3',
      label: `3 Star (${summary.countsByStar[3]})`,
      count: summary.countsByStar[3],
    },
    {
      key: '2',
      label: `2 Star (${summary.countsByStar[2]})`,
      count: summary.countsByStar[2],
    },
    {
      key: '1',
      label: `1 Star (${summary.countsByStar[1]})`,
      count: summary.countsByStar[1],
    },
    {
      key: 'comments',
      label: `With Comments (${summary.withCommentsCount})`,
      count: summary.withCommentsCount,
    },
    {
      key: 'media',
      label: `With Media (${withMediaCount})`,
      count: withMediaCount,
    },
  ].filter(
    (btn) => btn.key === 'all' || btn.count > 0 || activeFilter === btn.key
  );

  const editCommuteOptions =
    editCommute && !COMMUTE_MODES.includes(editCommute)
      ? [editCommute, ...COMMUTE_MODES]
      : COMMUTE_MODES;

  return (
    <section
      aria-label="Tourist reviews"
      className="mt-7 bg-white rounded-xl border border-slate-200/90 p-5 sm:p-7 shadow-2xs"
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#0A2E52]">
            Visitor Reviews
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Commuter &amp; visitor feedback for {spot.name}
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleForm}
          disabled={isSubmittingReview}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
        >
          <MessageSquarePlus className="w-4 h-4" />
          {showForm ? 'Cancel Review' : 'Write a Review'}
        </button>
      </div>

      {/* Rating Overview & Filter Box */}
      <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-4 sm:p-5 mb-6">
        <div className="flex flex-col md:flex-row md:items-center gap-5 md:gap-8">
          {/* Left Score Block */}
          <div className="shrink-0 flex md:flex-col items-center md:items-start gap-3 md:gap-1.5">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-extrabold text-[#0A2E52] leading-none">
                {summary.average.toFixed(1)}
              </span>
              <span className="text-sm font-medium text-slate-500">out of 5</span>
            </div>
            <StarRow rating={summary.average} size="w-4 h-4 sm:w-5 sm:h-5" />
          </div>

          {/* Right Filter Pills (Only populated buckets shown) */}
          <div className="flex flex-wrap gap-2">
            {filterButtons.map((btn) => {
              const isActive = activeFilter === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setActiveFilter(btn.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#EEF4F9] border-[#0A2E52] text-[#0A2E52] font-semibold'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-[#0A2E52]'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Review Submitted Feedback */}
      {submittedNotice && (
        <p className="mb-5 px-3.5 py-2.5 rounded-lg bg-emerald-50/80 border border-emerald-200/80 text-emerald-700 text-xs sm:text-sm font-medium">
          Thank you! Your review has been posted.
        </p>
      )}

      {/* Collapsible Write a Review Form */}
      {showForm && (
        <form
          onSubmit={handleSubmitReview}
          className="mb-6 p-4 sm:p-6 rounded-xl bg-[#EEF4F9]/60 border border-[#C6DCF2] space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#0A2E52] mb-1.5">Your Rating</p>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= (hoverRating || draftRating);
                  return (
                    <button
                      key={star}
                      type="button"
                      disabled={isSubmittingReview}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setDraftRating(star)}
                      aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                      className="p-0.5 cursor-pointer transition-transform hover:scale-110 disabled:opacity-60"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          active
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-300 fill-slate-200'
                        }`}
                      />
                    </button>
                  );
                })}
                <span className="ml-2 text-xs font-semibold text-[#0A2E52]">
                  {draftRating}.0 / 5
                </span>
              </div>
            </div>

            <div className="w-full sm:w-auto">
              <label
                htmlFor="review-commute-mode"
                className="block text-xs font-bold text-[#0A2E52] mb-1.5"
              >
                Arrived via
              </label>
              <select
                id="review-commute-mode"
                disabled={isSubmittingReview}
                value={draftCommute}
                onChange={(e) => setDraftCommute(e.target.value)}
                className="w-full sm:w-52 bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-700 focus:outline-none focus:border-[#0A2E52] disabled:opacity-60"
              >
                {COMMUTE_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!user && (
            <div>
              <label
                htmlFor="review-author"
                className="block text-xs font-bold text-[#0A2E52] mb-1.5"
              >
                Your Name (optional)
              </label>
              <input
                id="review-author"
                type="text"
                disabled={isSubmittingReview}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="e.g., Juan Dela Cruz"
                className="w-full sm:max-w-xs bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#0A2E52] disabled:opacity-60"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="review-comment"
              className="block text-xs font-bold text-[#0A2E52] mb-1.5"
            >
              Share your experience &amp; commute tips
            </label>
            <textarea
              id="review-comment"
              rows={3}
              disabled={isSubmittingReview}
              value={draftComment}
              onChange={(e) => setDraftComment(e.target.value)}
              placeholder="How was the spot? Any helpful tips for commuters or families?"
              className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#0A2E52] disabled:opacity-60"
            />
          </div>

          {/* Photo & Video Attachment Uploader */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#0A2E52]">
                Photos &amp; Videos ({draftMedia.length}/{MAX_ATTACHMENTS})
              </span>
              <span className="text-[11px] text-slate-500">
                JPG, PNG, WEBP or MP4 (max 25 MB)
              </span>
            </div>

            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFilesSelected}
              className="hidden"
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              multiple
              onChange={handleFilesSelected}
              className="hidden"
            />

            <div className="flex flex-wrap items-center gap-3">
              {draftMedia.map((item) => (
                <div
                  key={item.id}
                  className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-900 border border-slate-300 group shrink-0"
                >
                  {item.type === 'image' ? (
                    <img
                      src={item.url}
                      alt={item.name}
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
                      <span className="absolute inset-0 flex items-center justify-center bg-black/25 pointer-events-none">
                        <span className="w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center">
                          <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
                        </span>
                      </span>
                    </>
                  )}

                  <button
                    type="button"
                    disabled={isSubmittingReview}
                    onClick={() => removeDraftMedia(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}

              {draftMedia.length < MAX_ATTACHMENTS && (
                <>
                  <button
                    type="button"
                    disabled={isProcessingMedia || isSubmittingReview}
                    onClick={() => imageInputRef.current?.click()}
                    className="w-20 h-20 rounded-xl border-2 border-dashed border-[#0A2E52]/35 bg-white hover:bg-[#F8FAFC] hover:border-[#0A2E52] text-[#0A2E52] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isProcessingMedia ? (
                      <Spinner size="sm" variant="blue" label="Preparing photo" />
                    ) : (
                      <Camera className="w-5 h-5 text-[#1D5B96]" />
                    )}
                    <span className="text-[11px] font-semibold">Add Photo</span>
                  </button>

                  <button
                    type="button"
                    disabled={isProcessingMedia || isSubmittingReview}
                    onClick={() => videoInputRef.current?.click()}
                    className="w-20 h-20 rounded-xl border-2 border-dashed border-[#0A2E52]/35 bg-white hover:bg-[#F8FAFC] hover:border-[#0A2E52] text-[#0A2E52] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isProcessingMedia ? (
                      <Spinner size="sm" variant="blue" label="Preparing video" />
                    ) : (
                      <Video className="w-5 h-5 text-[#1D5B96]" />
                    )}
                    <span className="text-[11px] font-semibold">Add Video</span>
                  </button>
                </>
              )}
            </div>

            {isProcessingMedia && (
              <p
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-2 text-xs text-[#1D5B96] font-medium mt-2.5"
              >
                <Spinner size="xs" variant="blue" label="Processing media" />
                <span>Compressing &amp; preparing media attachment...</span>
              </p>
            )}

            {uploadError && (
              <p className="text-xs text-red-600 font-medium mt-2">{uploadError}</p>
            )}
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={isProcessingMedia || isSubmittingReview}
              aria-busy={isSubmittingReview}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmittingReview ? (
                <>
                  <Spinner size="xs" variant="white" label="Posting review" />
                  <span>Posting review...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Post Review</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Review List */}
      {filteredReviews.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-500">
          No reviews match this filter yet.
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {filteredReviews.map((review) => {
            const isHelpful = helpfulIds.includes(review.id);
            const displayHelpful =
              (review.helpfulCount || 0) + (isHelpful ? 1 : 0);
            const mediaList = Array.isArray(review.media) ? review.media : [];
            const isOwnReview = checkIsOwnReview(review);

            return (
              <article key={review.id} className="py-5 first:pt-1 last:pb-1">
                <div className="flex items-start gap-3.5">
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-full bg-[#EEF4F9] text-[#0A2E52] text-xs font-bold flex items-center justify-center shrink-0">
                    {review.initials}
                  </div>

                  {/* Body */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-800">
                        {review.author}
                      </p>
                      {isOwnReview && (
                        <span className="px-2 py-0.5 rounded bg-[#EEF4F9] text-[#0A2E52] text-[10px] font-bold">
                          You
                        </span>
                      )}
                    </div>

                    <div className="mt-1">
                      <StarRow rating={review.rating} size="w-3.5 h-3.5" />
                    </div>

                    <p className="text-[11px] text-slate-400 mt-1">
                      {review.date}
                      {review.editedAt ? ' (Edited)' : ''}
                      {review.commuteMode
                        ? ` | Arrived via: ${review.commuteMode}`
                        : ''}
                    </p>

                    {review.comment && (
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2.5">
                        {review.comment}
                      </p>
                    )}

                    {/* Attached Media Thumbnails */}
                    {mediaList.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2.5">
                        {mediaList.map((item, idx) => (
                          <button
                            key={item.id || idx}
                            type="button"
                            onClick={() =>
                              setLightbox({ items: mediaList, index: idx })
                            }
                            aria-label={`View attached ${item.type}`}
                            className="relative w-20 h-20 rounded-lg overflow-hidden bg-slate-900 border border-slate-200 hover:ring-2 hover:ring-[#0A2E52] transition-all cursor-pointer group shrink-0"
                          >
                            {item.type === 'image' ? (
                              <img
                                src={item.url}
                                alt={item.name || 'Visitor photo'}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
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
                                  <span className="w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center">
                                    <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
                                  </span>
                                </span>
                              </>
                            )}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Helpful, Edit, Report & Delete Action Row */}
                    <div className="mt-3 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => toggleHelpful(review.id)}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          isHelpful
                            ? 'text-[#0A2E52] font-semibold'
                            : 'text-slate-400 hover:text-[#0A2E52]'
                        }`}
                      >
                        <ThumbsUp
                          className={`w-3.5 h-3.5 ${
                            isHelpful ? 'fill-[#0A2E52]' : ''
                          }`}
                        />
                        <span>
                          Helpful{displayHelpful > 0 ? ` (${displayHelpful})` : ''}
                        </span>
                      </button>

                      {isOwnReview ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(review)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#0A2E52] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setReviewToDelete(review)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setReviewToReport(review)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-amber-700 transition-colors cursor-pointer"
                        >
                          <Flag className="w-3.5 h-3.5" />
                          <span>Report</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ==================== EDIT REVIEW MODAL ==================== */}
      {editingReview && (
        <div
          onClick={handleCloseEditModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-review-modal-title"
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[540px] max-h-[90vh] flex flex-col bg-white rounded-xl border border-slate-200/90 shadow-2xl overflow-hidden my-auto"
          >
            {/* Header */}
            <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
              <div>
                <h3
                  id="edit-review-modal-title"
                  className="text-lg font-bold text-[#0A2E52] tracking-tight"
                >
                  Edit Your Review
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Update your rating, commute mode, comment, or photos for{' '}
                  {spot.name}.
                </p>
              </div>
              <button
                type="button"
                disabled={isSavingEdit}
                onClick={handleCloseEditModal}
                aria-label="Close edit review modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <form
              onSubmit={handleSaveEditedReview}
              className="px-6 py-5 overflow-y-auto space-y-4 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#0A2E52] mb-1.5">
                    Your Rating
                  </p>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= (editHoverRating || editRating);
                      return (
                        <button
                          key={star}
                          type="button"
                          disabled={isSavingEdit}
                          onMouseEnter={() => setEditHoverRating(star)}
                          onMouseLeave={() => setEditHoverRating(0)}
                          onClick={() => setEditRating(star)}
                          aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                          className="p-0.5 cursor-pointer transition-transform hover:scale-110 disabled:opacity-60"
                        >
                          <Star
                            className={`w-6 h-6 ${
                              active
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-300 fill-slate-200'
                            }`}
                          />
                        </button>
                      );
                    })}
                    <span className="ml-2 text-xs font-semibold text-[#0A2E52]">
                      {editRating}.0 / 5
                    </span>
                  </div>
                </div>

                <div className="w-full sm:w-auto">
                  <label
                    htmlFor="edit-review-commute"
                    className="block text-xs font-bold text-[#0A2E52] mb-1.5"
                  >
                    Arrived via
                  </label>
                  <select
                    id="edit-review-commute"
                    disabled={isSavingEdit}
                    value={editCommute}
                    onChange={(e) => setEditCommute(e.target.value)}
                    className="w-full sm:w-52 bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-700 focus:outline-none focus:border-[#0A2E52] disabled:opacity-60"
                  >
                    {editCommuteOptions.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-review-comment"
                  className="block text-xs font-bold text-[#0A2E52] mb-1.5"
                >
                  Your Experience &amp; Commute Tips
                </label>
                <textarea
                  id="edit-review-comment"
                  rows={3}
                  disabled={isSavingEdit}
                  value={editComment}
                  onChange={(e) => setEditComment(e.target.value)}
                  placeholder="Share your experience or commute tips..."
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#0A2E52] disabled:opacity-60"
                />
              </div>

              {/* Edit Attached Photos & Videos */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#0A2E52]">
                    Photos &amp; Videos ({editMedia.length}/{MAX_ATTACHMENTS})
                  </span>
                  <span className="text-[11px] text-slate-500">
                    JPG, PNG, WEBP or MP4 (max 25 MB)
                  </span>
                </div>

                <input
                  ref={editImageInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleEditFilesSelected}
                  className="hidden"
                />
                <input
                  ref={editVideoInputRef}
                  type="file"
                  accept="video/*"
                  multiple
                  onChange={handleEditFilesSelected}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-3">
                  {editMedia.map((item) => (
                    <div
                      key={item.id}
                      className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-900 border border-slate-300 group shrink-0"
                    >
                      {item.type === 'image' ? (
                        <img
                          src={item.url}
                          alt={item.name}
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
                          <span className="absolute inset-0 flex items-center justify-center bg-black/25 pointer-events-none">
                            <span className="w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center">
                              <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
                            </span>
                          </span>
                        </>
                      )}

                      <button
                        type="button"
                        disabled={isSavingEdit}
                        onClick={() => removeEditMedia(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}

                  {editMedia.length < MAX_ATTACHMENTS && (
                    <>
                      <button
                        type="button"
                        disabled={isProcessingEditMedia || isSavingEdit}
                        onClick={() => editImageInputRef.current?.click()}
                        className="w-20 h-20 rounded-xl border-2 border-dashed border-[#0A2E52]/35 bg-white hover:bg-[#F8FAFC] hover:border-[#0A2E52] text-[#0A2E52] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isProcessingEditMedia ? (
                          <Spinner size="sm" variant="blue" label="Preparing photo" />
                        ) : (
                          <Camera className="w-5 h-5 text-[#1D5B96]" />
                        )}
                        <span className="text-[11px] font-semibold">Add Photo</span>
                      </button>

                      <button
                        type="button"
                        disabled={isProcessingEditMedia || isSavingEdit}
                        onClick={() => editVideoInputRef.current?.click()}
                        className="w-20 h-20 rounded-xl border-2 border-dashed border-[#0A2E52]/35 bg-white hover:bg-[#F8FAFC] hover:border-[#0A2E52] text-[#0A2E52] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isProcessingEditMedia ? (
                          <Spinner size="sm" variant="blue" label="Preparing video" />
                        ) : (
                          <Video className="w-5 h-5 text-[#1D5B96]" />
                        )}
                        <span className="text-[11px] font-semibold">Add Video</span>
                      </button>
                    </>
                  )}
                </div>

                {isProcessingEditMedia && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="inline-flex items-center gap-2 text-xs text-[#1D5B96] font-medium mt-2.5"
                  >
                    <Spinner size="xs" variant="blue" label="Processing media" />
                    <span>Compressing &amp; preparing media attachment...</span>
                  </p>
                )}

                {editUploadError && (
                  <p className="text-xs text-red-600 font-medium mt-2">
                    {editUploadError}
                  </p>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={isSavingEdit}
                  onClick={handleCloseEditModal}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessingEditMedia || isSavingEdit}
                  aria-busy={isSavingEdit}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSavingEdit && (
                    <Spinner size="xs" variant="white" label="Saving changes" />
                  )}
                  <span>{isSavingEdit ? 'Saving changes...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== REPORT REVIEW MODAL ==================== */}
      <ReportModal
        isOpen={Boolean(reviewToReport)}
        onClose={() => setReviewToReport(null)}
        mode="review"
        spot={spot}
        review={reviewToReport}
        user={user}
      />

      {/* Full-Screen Media Lightbox Viewer */}
      {lightbox && lightbox.items[lightbox.index] && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full flex flex-col items-center"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close media viewer"
              className="self-end mb-2.5 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Active Photo or Video */}
            <div className="relative w-full max-h-[78vh] rounded-xl overflow-hidden bg-black flex items-center justify-center">
              {lightbox.items[lightbox.index].type === 'image' ? (
                <img
                  src={lightbox.items[lightbox.index].url}
                  alt={
                    lightbox.items[lightbox.index].name || 'Review attachment'
                  }
                  className="max-h-[78vh] w-auto object-contain"
                />
              ) : (
                <video
                  src={lightbox.items[lightbox.index].url}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[78vh] w-full object-contain"
                />
              )}

              {/* Prev / Next Controls */}
              {lightbox.items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((prev) => ({
                        ...prev,
                        index:
                          prev.index === 0
                            ? prev.items.length - 1
                            : prev.index - 1,
                      }))
                    }
                    aria-label="Previous attachment"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-md cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((prev) => ({
                        ...prev,
                        index:
                          prev.index === prev.items.length - 1
                            ? 0
                            : prev.index + 1,
                      }))
                    }
                    aria-label="Next attachment"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-md cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <p className="mt-2.5 text-xs text-white/75">
              {lightbox.index + 1} of {lightbox.items.length}
            </p>
          </div>
        </div>
      )}

      {/* Delete Posted Review Confirmation Prompt */}
      <ConfirmModal
        isOpen={Boolean(reviewToDelete)}
        title="Delete this review?"
        description={`Your rating and comment for ${spot.name} will be permanently removed.`}
        confirmLabel="Delete review"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDeleteReview}
        onCancel={() => setReviewToDelete(null)}
      />

      {/* Discard Unsaved Review Draft Confirmation Prompt */}
      <ConfirmModal
        isOpen={showDiscardDraftModal}
        title="Discard your review?"
        description="Your written feedback and attached photos or videos will not be saved."
        confirmLabel="Discard"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDiscardDraft}
        onCancel={() => setShowDiscardDraftModal(false)}
      />
    </section>
  );
}