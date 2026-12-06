import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flag, Star } from 'lucide-react';
import ReportModal from './ReportModal';
import { useToast } from '../context/useToast';
import { addSpotReview, useSpotReviews } from '../data/pasigReviewsData';

function Stars({ rating }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${
            star <= Number(rating)
              ? 'fill-amber-400 text-amber-400'
              : 'fill-slate-200 text-slate-200'
          }`}
        />
      ))}
    </span>
  );
}

export default function TouristReviewsSection({ spot, user }) {
  const { showToast } = useToast();
  const { reviews, error } = useSpotReviews(spot.spot_id);
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const [reviewToReport, setReviewToReport] = useState(null);
  const [formError, setFormError] = useState('');

  const average =
    reviews.length > 0
      ? (
          reviews.reduce((sum, review) => sum + Number(review.rating), 0) /
          reviews.length
        ).toFixed(1)
      : '0.0';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    try {
      await addSpotReview(spot.spot_id, {
        rating: Number(rating),
        comment: comment.trim(),
      });
      setComment('');
      setRating('5');
      showToast({
        type: 'success',
        title: 'Review posted',
        message: 'Your review was added to this tourist spot.',
      });
    } catch (submitError) {
      setFormError(submitError.message);
    }
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0A2E52]">
            Visitor Reviews
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'} for{' '}
            {spot.name}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A2E52]">
          <Stars rating={Math.round(Number(average))} />
          {average}
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {user ? (
        <form
          onSubmit={handleSubmit}
          className="mb-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4"
        >
          <h3 className="mb-3 text-sm font-bold text-[#0A2E52]">
            Write a review
          </h3>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <label
              htmlFor="review-rating"
              className="text-xs font-semibold text-slate-600"
            >
              Rating
            </label>
            <select
              id="review-rating"
              value={rating}
              onChange={(event) => setRating(event.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
            >
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>
                  {value} {value === 1 ? 'star' : 'stars'}
                </option>
              ))}
            </select>
          </div>
          <label htmlFor="review-comment" className="sr-only">
            Your review
          </label>
          <textarea
            id="review-comment"
            required
            maxLength={2000}
            rows={3}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Share your experience with this tourist spot."
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0A2E52] focus:outline-none focus:ring-2 focus:ring-[#0A2E52]/10"
          />
          {formError && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-600">
              {formError}
            </p>
          )}
          <button
            type="submit"
            className="mt-3 rounded-xl bg-[#0A2E52] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#07213C]"
          >
            Post review
          </button>
        </form>
      ) : (
        <p className="mb-6 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm text-slate-600">
          <Link to="/login" className="font-semibold text-[#0A2E52] underline">
            Sign in
          </Link>{' '}
          to write a review. Visitors may report inaccurate spot information
          without an account.
        </p>
      )}

      {reviews.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 px-4 py-7 text-center text-sm text-slate-500">
          No reviews yet. Be the first to share your experience.
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {reviews.map((review) => (
            <article key={review.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#0A2E52]">
                    {review.author || 'PasigSpot visitor'}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <Stars rating={review.rating} />
                    <span className="text-xs text-slate-400">
                      {review.createdAt
                        ? new Date(review.createdAt).toLocaleDateString()
                        : ''}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewToReport(review)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-amber-50 hover:text-amber-800"
                >
                  <Flag className="h-3.5 w-3.5" />
                  Report review
                </button>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {review.comment}
              </p>
            </article>
          ))}
        </div>
      )}

      <ReportModal
        isOpen={Boolean(reviewToReport)}
        onClose={() => setReviewToReport(null)}
        mode="review"
        spot={spot}
        review={reviewToReport}
        user={user}
      />
    </div>
  );
}
