const REVIEWS_STORAGE_KEY = 'pasigspot_reviews_v1';
const HIDDEN_SEED_REVIEWS_KEY = 'pasigspot_hidden_seed_reviews_v1';
export const REVIEWS_EVENT = 'pasigspot:reviews-updated';

const SEEDED_REVIEWS = {
  1: [
    {
      id: 'seed-1-1',
      author: 'Maria Clara Santos',
      initials: 'MS',
      rating: 5,
      date: '2026-11-18 10:15',
      commuteMode: 'Pasig River Ferry (Maybunga)',
      comment:
        'Super relaxing weekend spot! We took the free MMDA Ferry to Maybunga Station to skip C5 traffic, then a quick tricycle straight to RAVE. The botanical garden and boating lagoon are very well maintained.',
      helpfulCount: 14,
      media: [],
    },
    {
      id: 'seed-1-2',
      author: 'Paolo Mendoza',
      initials: 'PM',
      rating: 5,
      date: '2026-11-12 15:40',
      commuteMode: 'Jeepney / Tricycle',
      comment:
        'Great place for family picnics and jogging. Free general admission is a huge plus—just bring small bills if you plan to try the mini zoo or adventure rides.',
      helpfulCount: 9,
      media: [],
    },
    {
      id: 'seed-1-3',
      author: 'Jessa Lim',
      initials: 'JL',
      rating: 4,
      date: '2026-11-05 11:20',
      commuteMode: 'Pasig River Ferry (Maybunga)',
      comment:
        'Clean and shaded park. Can get a bit busy near lunch time on Fridays, so going early around 9 AM is best.',
      helpfulCount: 4,
      media: [],
    },
  ],
};

function readHiddenSeedIds() {
  try {
    const raw = localStorage.getItem(HIDDEN_SEED_REVIEWS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getDefaultReviewsForSpot(spotId) {
  const idNum = Number(spotId);
  const hiddenIds = new Set(readHiddenSeedIds());
  const base = SEEDED_REVIEWS[idNum] || [
    {
      id: `seed-${idNum}-1`,
      author: 'Angelo Reyes',
      initials: 'AR',
      rating: 5,
      date: '2026-11-14 09:30',
      commuteMode: 'Pasig River Ferry',
      comment:
        'Easy to reach using the commuter guide here. Definitely worth visiting if you are exploring Pasig City.',
      helpfulCount: 6,
      media: [],
    },
    {
      id: `seed-${idNum}-2`,
      author: 'Camille Bautista',
      initials: 'CB',
      rating: 4,
      date: '2026-11-08 16:05',
      commuteMode: 'Jeepney / Tricycle',
      comment:
        'Nice local landmark and very budget-friendly commute from MRT Shaw Crossing. Bring water and wear comfortable shoes.',
      helpfulCount: 3,
      media: [],
    },
  ];

  return base.filter((r) => !hiddenIds.has(r.id));
}

function readStoredReviews() {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getSpotReviews(spotId) {
  const stored = readStoredReviews();
  const userReviews = stored[String(spotId)] || [];
  const seeded = getDefaultReviewsForSpot(spotId);
  return [...userReviews, ...seeded];
}

export function addSpotReview(spotId, newReview) {
  const stored = readStoredReviews();
  const key = String(spotId);
  const existing = stored[key] || [];

  // Only persist Data URLs in localStorage (blob: URLs expire on reload)
  const persistableMedia = (newReview.media || []).filter(
    (item) => typeof item.url === 'string' && item.url.startsWith('data:')
  );

  const reviewForStorage = {
    ...newReview,
    media: persistableMedia,
  };

  const updatedStorage = {
    ...stored,
    [key]: [reviewForStorage, ...existing],
  };

  let storageQuotaExceeded = false;
  try {
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(updatedStorage));
  } catch {
    storageQuotaExceeded = true;
    const fallbackStorage = {
      ...stored,
      [key]: [{ ...newReview, media: [] }, ...existing],
    };
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(fallbackStorage));
    } catch {
      // Ignore if storage is disabled or completely full
    }
  }

  window.dispatchEvent(new CustomEvent(REVIEWS_EVENT));
  const seeded = getDefaultReviewsForSpot(spotId);
  const result = [newReview, ...existing, ...seeded];
  result.storageQuotaExceeded = storageQuotaExceeded;
  return result;
}

export function updateSpotReview(spotId, reviewId, updates) {
  const stored = readStoredReviews();
  const key = String(spotId);
  const existing = stored[key] || [];

  const nextMedia = Array.isArray(updates.media) ? updates.media : [];
  const persistableMedia = nextMedia.filter(
    (item) => typeof item.url === 'string' && item.url.startsWith('data:')
  );

  let updatedFullReview = null;

  const updatedList = existing.map((rev) => {
    if (rev.id !== reviewId) return rev;
    updatedFullReview = {
      ...rev,
      rating: Number(updates.rating) || rev.rating,
      commuteMode:
        updates.commuteMode !== undefined ? updates.commuteMode : rev.commuteMode,
      comment:
        updates.comment !== undefined ? updates.comment.trim() : rev.comment,
      media: nextMedia,
      editedAt: new Date().toISOString(),
    };
    return {
      ...updatedFullReview,
      media: persistableMedia,
    };
  });

  const updatedStorage = {
    ...stored,
    [key]: updatedList,
  };

  let storageQuotaExceeded = false;
  try {
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(updatedStorage));
  } catch {
    storageQuotaExceeded = true;
    // Fallback without heavy media if quota is exceeded
    const fallbackList = updatedList.map((rev) =>
      rev.id === reviewId ? { ...rev, media: [] } : rev
    );
    try {
      localStorage.setItem(
        REVIEWS_STORAGE_KEY,
        JSON.stringify({ ...stored, [key]: fallbackList })
      );
    } catch {
      // Ignore if storage is disabled or completely full
    }
  }

  window.dispatchEvent(new CustomEvent(REVIEWS_EVENT));

  const currentCombined = getSpotReviews(spotId);
  const result = !updatedFullReview
    ? currentCombined
    : currentCombined.map((r) => (r.id === reviewId ? updatedFullReview : r));
  result.storageQuotaExceeded = storageQuotaExceeded;
  return result;
}

export function deleteSpotReview(spotId, reviewId) {
  const stored = readStoredReviews();
  const key = String(spotId);
  const existing = stored[key] || [];
  const filtered = existing.filter((r) => r.id !== reviewId);

  const updatedStorage = {
    ...stored,
    [key]: filtered,
  };

  try {
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(updatedStorage));
  } catch {
    // Ignore storage errors
  }

  // Also support hiding a seeded review if moderated by admin
  if (String(reviewId).startsWith('seed-')) {
    const hidden = new Set(readHiddenSeedIds());
    hidden.add(reviewId);
    try {
      localStorage.setItem(
        HIDDEN_SEED_REVIEWS_KEY,
        JSON.stringify(Array.from(hidden))
      );
    } catch {
      // Ignore storage errors
    }
  }

  window.dispatchEvent(new CustomEvent(REVIEWS_EVENT));
  return getSpotReviews(spotId);
}

export function getAllUserPostedReviews() {
  const stored = readStoredReviews();
  const collected = [];

  for (const [spotId, list] of Object.entries(stored)) {
    if (!Array.isArray(list)) continue;
    for (const review of list) {
      if (String(review.id).startsWith('user-')) {
        collected.push({
          ...review,
          spotId: Number(spotId),
        });
      }
    }
  }

  return collected.sort((a, b) =>
    String(b.date || '').localeCompare(String(a.date || ''))
  );
}

export function getAllReviewsForAdmin(spots = []) {
  const collected = [];

  for (const spot of spots) {
    const spotReviews = getSpotReviews(spot.spot_id);
    for (const review of spotReviews) {
      collected.push({
        ...review,
        spotId: Number(spot.spot_id),
        spotName: spot.name,
        isUserSubmitted: String(review.id).startsWith('user-'),
      });
    }
  }

  return collected.sort((a, b) =>
    String(b.date || '').localeCompare(String(a.date || ''))
  );
}

export function getSpotRatingSummary(spotId) {
  const reviews = getSpotReviews(spotId);
  const count = reviews.length;

  const countsByStar = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let total = 0;

  for (const r of reviews) {
    const star = Math.min(5, Math.max(1, Number(r.rating) || 5));
    countsByStar[star] += 1;
    total += star;
  }

  const average = count > 0 ? Number((total / count).toFixed(1)) : 0;
  const withCommentsCount = reviews.filter(
    (r) => r.comment && r.comment.trim().length > 0
  ).length;
  const withMediaCount = reviews.filter(
    (r) => Array.isArray(r.media) && r.media.length > 0
  ).length;

  return {
    average,
    count,
    countsByStar,
    withCommentsCount,
    withMediaCount,
  };
}