import { useEffect, useState } from 'react';
import { apiRequest } from '../api/http';

const REVIEWS_EVENT = 'pasigspot:reviews-updated';

export async function getSpotReviews(spotId) {
  const { reviews } = await apiRequest(`/api/spots/${spotId}/reviews`);
  return reviews;
}

export async function addSpotReview(spotId, review) {
  const result = await apiRequest(`/api/spots/${spotId}/reviews`, {
    method: 'POST',
    body: review,
  });
  window.dispatchEvent(new Event(REVIEWS_EVENT));
  window.dispatchEvent(new Event('pasigspot:spots-updated'));
  return result.review;
}

export async function getAllReviewsForAdmin() {
  const { reviews } = await apiRequest('/api/admin/reviews');
  return reviews;
}

export async function deleteSpotReview(reviewId) {
  await apiRequest(`/api/admin/reviews/${reviewId}`, { method: 'DELETE' });
  window.dispatchEvent(new Event(REVIEWS_EVENT));
  window.dispatchEvent(new Event('pasigspot:spots-updated'));
}

export function useSpotReviews(spotId) {
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    getSpotReviews(spotId)
      .then((nextReviews) => {
        if (!active) return;
        setReviews(nextReviews);
        setError('');
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      });

    return () => {
      active = false;
    };
  }, [spotId, version]);

  useEffect(() => {
    const refresh = () => setVersion((current) => current + 1);
    window.addEventListener(REVIEWS_EVENT, refresh);
    return () => window.removeEventListener(REVIEWS_EVENT, refresh);
  }, []);

  return { reviews, error };
}
