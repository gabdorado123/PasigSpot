import { useState, useEffect } from 'react';
import { Flag, X, Star, Image as ImageIcon } from 'lucide-react';
import { submitReport } from '../data/pasigSpotsStore';
import { useToast } from '../context/useToast';

const SPOT_INFO_CATEGORIES = [
  'Entrance Fee / Admission Policy',
  'Operating Hours / Schedule',
  'Temporarily Closed / Reopened Status',
  'Commute Guide / Ferry & Jeepney Fare',
  'Address / Contact Details',
];

const REVIEW_REPORT_REASONS = [
  'Spam or Promotional Content',
  'Inappropriate or Offensive Language',
  'Inappropriate or Irrelevant Photo/Video',
  'False or Misleading Commute/Fee Info',
  'Harassment or Hate Speech',
];

export default function ReportModal({
  isOpen,
  onClose,
  mode = 'spot_info', // 'spot_info' | 'review'
  spot,
  review = null,
  user = null,
}) {
  const { showToast } = useToast();

  const isReviewMode = mode === 'review' && Boolean(review);
  const categoryOptions = isReviewMode
    ? REVIEW_REPORT_REASONS
    : SPOT_INFO_CATEGORIES;

  const userDisplayName = user?.full_name || user?.name || '';

  const [selectedCategory, setSelectedCategory] = useState(categoryOptions[0]);
  const [suggestedCorrection, setSuggestedCorrection] = useState('');
  const [details, setDetails] = useState('');
  const [reporterName, setReporterName] = useState(userDisplayName);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setSelectedCategory(
      mode === 'review' ? REVIEW_REPORT_REASONS[0] : SPOT_INFO_CATEGORIES[0]
    );
    setSuggestedCorrection('');
    setDetails('');
    setReporterName(user?.full_name || user?.name || '');
    setValidationError('');
  }, [isOpen, mode, spot?.spot_id, review?.id, user?.full_name, user?.name]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !spot) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !isReviewMode &&
      !suggestedCorrection.trim() &&
      !details.trim()
    ) {
      setValidationError(
        'Please provide a suggested correction or brief details about what changed.'
      );
      return;
    }

    submitReport({
      type: isReviewMode ? 'review' : 'spot_info',
      spotId: spot.spot_id,
      spotName: spot.name,
      category: selectedCategory,
      suggestedCorrection: isReviewMode ? '' : suggestedCorrection,
      details,
      reporterName:
        (user?.full_name || user?.name || reporterName).trim() ||
        'Pasig Visitor',
      reviewId: isReviewMode ? review.id : null,
      reviewAuthor: isReviewMode ? review.author : '',
      reviewComment: isReviewMode ? review.comment : '',
      reviewRating: isReviewMode ? review.rating : null,
      reviewMediaCount:
        isReviewMode && Array.isArray(review.media) ? review.media.length : 0,
    });

    showToast({
      type: 'success',
      title: isReviewMode
        ? 'Review flagged for moderation'
        : 'Outdated info reported',
      message:
        'Thank you! Pasig Tourism Admins can now review and act on your report.',
    });

    onClose();
  };

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[520px] max-h-[90vh] flex flex-col bg-white rounded-xl border border-slate-200/90 shadow-2xl overflow-hidden my-auto"
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/80 flex items-center justify-center shrink-0 mt-0.5">
              <Flag className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="report-modal-title"
                className="text-lg font-bold text-[#0A2E52] tracking-tight"
              >
                {isReviewMode
                  ? 'Report Visitor Review'
                  : 'Report Outdated Spot Info'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isReviewMode
                  ? `Flag inappropriate content on ${spot.name}`
                  : `Help keep details accurate for ${spot.name}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close report modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="px-6 py-5 overflow-y-auto space-y-4 text-sm"
        >
          {/* Context Preview Box */}
          {isReviewMode ? (
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0A2E52]">
                  Review by {review.author}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {Number(review.rating).toFixed(1)}
                </span>
              </div>
              {review.comment ? (
                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                  &ldquo;{review.comment}&rdquo;
                </p>
              ) : (
                <p className="text-xs italic text-slate-400">
                  (No written comment)
                </p>
              )}
              {Array.isArray(review.media) && review.media.length > 0 && (
                <p className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1D5B96]">
                  <ImageIcon className="w-3.5 h-3.5" />
                  Includes {review.media.length} attached media item
                  {review.media.length > 1 ? 's' : ''}
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-xl bg-[#F4F8FC] border border-[#DCE8F5] p-3.5 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-400 block">Current Admission</span>
                <span className="font-bold text-[#0A2E52]">
                  {spot.entrance_fee_label || 'Free'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Current Hours</span>
                <span className="font-bold text-[#0A2E52]">
                  {spot.operating_hours || 'Not listed'}
                </span>
              </div>
            </div>
          )}

          {/* Category / Reason Selector */}
          <div>
            <label className="block text-xs font-bold text-[#0A2E52] mb-2">
              {isReviewMode
                ? 'Why are you reporting this review?'
                : 'What information needs updating?'}
            </label>
            <div className="space-y-2">
              {categoryOptions.map((option) => {
                const checked = selectedCategory === option;
                return (
                  <label
                    key={option}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                      checked
                        ? 'bg-[#EEF4F9] border-[#0A2E52] text-[#0A2E52] font-semibold'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="report-category"
                      value={option}
                      checked={checked}
                      onChange={() => {
                        setSelectedCategory(option);
                        setValidationError('');
                      }}
                      className="accent-[#0A2E52]"
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Suggested Correction (Spot Info Mode Only) */}
          {!isReviewMode && (
            <div>
              <label
                htmlFor="report-suggested-correction"
                className="block text-xs font-bold text-[#0A2E52] mb-1.5"
              >
                Suggested Correction
              </label>
              <input
                id="report-suggested-correction"
                type="text"
                value={suggestedCorrection}
                onChange={(e) => {
                  setSuggestedCorrection(e.target.value);
                  setValidationError('');
                }}
                placeholder="e.g., Entrance fee is now ₱50, or Open until 8:00 PM"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0A2E52]"
              />
            </div>
          )}

          {/* Additional Details */}
          <div>
            <label
              htmlFor="report-details"
              className="block text-xs font-bold text-[#0A2E52] mb-1.5"
            >
              {isReviewMode
                ? 'Additional Context (optional)'
                : 'Additional Details'}
            </label>
            <textarea
              id="report-details"
              rows={3}
              value={details}
              onChange={(e) => {
                setDetails(e.target.value);
                setValidationError('');
              }}
              placeholder={
                isReviewMode
                  ? 'Share any extra details for our moderators...'
                  : 'When did you visit or notice this update?'
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0A2E52]"
            />
          </div>

          {/* Guest Reporter Name */}
          {!user && (
            <div>
              <label
                htmlFor="report-sender-name"
                className="block text-xs font-bold text-[#0A2E52] mb-1.5"
              >
                Your Name (optional)
              </label>
              <input
                id="report-sender-name"
                type="text"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="e.g., Juan Dela Cruz"
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0A2E52]"
              />
            </div>
          )}

          {validationError && (
            <p className="text-xs font-medium text-red-600">{validationError}</p>
          )}

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0A2E52] hover:bg-[#07213C] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}