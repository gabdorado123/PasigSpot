import { useState, useEffect, useCallback } from 'react';
import { PASIG_SPOTS } from './pasigSpots';

const SPOTS_STORAGE_KEY = 'pasigspot_spots_v1';
const ADVISORY_STORAGE_KEY = 'pasigspot_ferry_advisory';
const REPORTS_STORAGE_KEY = 'pasigspot_reports_v1';
const NETWORK_DELAY_KEY = 'pasigspot_network_delay';

const SPOTS_EVENT = 'pasigspot:spots-updated';
const ADVISORY_EVENT = 'pasigspot:advisory-updated';
const REPORTS_EVENT = 'pasigspot:reports-updated';

export const DEFAULT_FERRY_ADVISORY = {
  status: 'Operating', // 'Operating' | 'Limited Service' | 'Suspended'
  headline:
    'Live Ferry Advisory: MMDA Pasig River Ferry Operating (7:00 AM – 5:30 PM, Mon–Sat • Free Ride with Valid ID)',
  updatedAt: 'Updated by Pasig City Tourism & MMDA Ferry Desk',
};

const SEEDED_REPORTS = [
  {
    id: 'rep-seed-1',
    type: 'spot_info', // 'spot_info' | 'review'
    status: 'Pending', // 'Pending' | 'Resolved' | 'Dismissed'
    spotId: 1,
    spotName: 'Rainforest Adventure Experience (RAVE)',
    category: 'Operating Hours / Schedule',
    suggestedCorrection:
      'Boating lagoon closes 30 minutes earlier at 4:30 PM on weekdays.',
    details:
      'Visited last Tuesday afternoon and staff mentioned the lagoon ticket booth stops issuing boat passes by 4:30 PM.',
    reporterName: 'Clarissa D.',
    createdAt: '2026-11-28 14:20',
    resolvedAt: '',
  },
];

/**
 * Returns optional simulated network latency (ms) for testing weak-signal UX.
 * Default is a brief 220ms hydration window so skeleton states register cleanly without feeling sluggish.
 */
export function getConfiguredNetworkDelay() {
  try {
    const custom = Number(localStorage.getItem(NETWORK_DELAY_KEY));
    if (!Number.isNaN(custom) && custom >= 0) {
      return custom;
    }
  } catch {
    // Ignore storage access issues
  }
  return 220;
}

function normalizeSpot(raw) {
  const fee =
    raw.entrance_fee !== undefined &&
    raw.entrance_fee !== null &&
    raw.entrance_fee !== ''
      ? Number(raw.entrance_fee)
      : 0;

  const isFerry = Number(raw.is_ferry_accessible) === 1 ? 1 : 0;
  const imageUrl = raw.image_url || '/rainfo.png';

  const gallery =
    Array.isArray(raw.gallery) && raw.gallery.length > 0
      ? raw.gallery
      : [{ url: imageUrl, caption: raw.name || 'Pasig Destination', theme: 'park' }];

  return {
    ...raw,
    spot_id: Number(raw.spot_id),
    status: raw.status === 'Closed' ? 'Closed' : 'Open',
    entrance_fee: Number.isNaN(fee) ? 0 : fee,
    entrance_fee_label:
      raw.entrance_fee_label ||
      (fee === 0 ? 'Free' : `₱${fee.toFixed(2)}`),
    is_free_entry: fee === 0 ? 1 : 0,
    is_ferry_accessible: isFerry,
    nearest_ferry_station: isFerry
      ? raw.nearest_ferry_station || 'San Joaquin Station'
      : 'None',
    highlights: Array.isArray(raw.highlights)
      ? raw.highlights.filter(Boolean)
      : [],
    ferry_guide: isFerry ? raw.ferry_guide || '' : null,
    image_url: imageUrl,
    gallery,
    closure_note: raw.closure_note || '',
  };
}

function writeSpots(spots) {
  try {
    localStorage.setItem(SPOTS_STORAGE_KEY, JSON.stringify(spots));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent(SPOTS_EVENT));
}

export function getSpots() {
  try {
    const raw = localStorage.getItem(SPOTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map(normalizeSpot);
      }
    }
  } catch {
    // Fallback to seed spots
  }

  const seeded = PASIG_SPOTS.map(normalizeSpot);
  try {
    localStorage.setItem(SPOTS_STORAGE_KEY, JSON.stringify(seeded));
  } catch {
    // Ignore storage errors
  }
  return seeded;
}

export function getSpotById(spotId) {
  const numericId = Number(spotId);
  return getSpots().find((s) => s.spot_id === numericId);
}

export function saveSpot(spotInput) {
  const current = getSpots();
  const existingId = spotInput.spot_id ? Number(spotInput.spot_id) : null;

  if (existingId && current.some((s) => s.spot_id === existingId)) {
    const updated = current.map((s) =>
      s.spot_id === existingId ? normalizeSpot({ ...s, ...spotInput }) : s
    );
    writeSpots(updated);
    return updated.find((s) => s.spot_id === existingId);
  }

  const nextId =
    current.reduce((max, s) => Math.max(max, Number(s.spot_id) || 0), 0) + 1;
  const created = normalizeSpot({
    ...spotInput,
    spot_id: nextId,
  });

  writeSpots([...current, created]);
  return created;
}

export function toggleSpotStatus(spotId, closureNote = '') {
  const current = getSpots();
  const numericId = Number(spotId);

  const updated = current.map((s) => {
    if (s.spot_id !== numericId) return s;
    const nextStatus = s.status === 'Open' ? 'Closed' : 'Open';
    return normalizeSpot({
      ...s,
      status: nextStatus,
      closure_note: nextStatus === 'Closed' ? closureNote : '',
    });
  });

  writeSpots(updated);
  return updated.find((s) => s.spot_id === numericId);
}

export function deleteSpot(spotId) {
  const numericId = Number(spotId);
  const filtered = getSpots().filter((s) => s.spot_id !== numericId);
  writeSpots(filtered);
  return filtered;
}

export function resetSpotsToDefault() {
  const seeded = PASIG_SPOTS.map(normalizeSpot);
  writeSpots(seeded);
  return seeded;
}

export function getFerryAdvisory() {
  try {
    const raw = localStorage.getItem(ADVISORY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.headline) {
        return {
          status: parsed.status || 'Operating',
          headline: parsed.headline,
          updatedAt: parsed.updatedAt || DEFAULT_FERRY_ADVISORY.updatedAt,
        };
      }
    }
  } catch {
    // Fallback to default advisory
  }
  return DEFAULT_FERRY_ADVISORY;
}

export function updateFerryAdvisory({ status, headline }) {
  const nowLabel = new Date().toLocaleString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const next = {
    status: status || 'Operating',
    headline: (headline || '').trim() || DEFAULT_FERRY_ADVISORY.headline,
    updatedAt: `Updated ${nowLabel} by Tourism Admin`,
  };

  try {
    localStorage.setItem(ADVISORY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }

  window.dispatchEvent(new CustomEvent(ADVISORY_EVENT));
  return next;
}

/* ==================== VISITOR REPORTS STORE ==================== */

function formatReportTimestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function writeReports(reports) {
  try {
    localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent(REPORTS_EVENT));
}

export function getReports() {
  try {
    const raw = localStorage.getItem(REPORTS_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seeded reports
  }

  try {
    localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(SEEDED_REPORTS));
  } catch {
    // Ignore storage errors
  }
  return SEEDED_REPORTS;
}

export function submitReport(reportInput) {
  const current = getReports();
  const created = {
    id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: reportInput.type === 'review' ? 'review' : 'spot_info',
    status: 'Pending',
    spotId: Number(reportInput.spotId),
    spotName: reportInput.spotName || 'Pasig Destination',
    category: reportInput.category || 'General Issue',
    suggestedCorrection: (reportInput.suggestedCorrection || '').trim(),
    details: (reportInput.details || '').trim(),
    reporterName: (reportInput.reporterName || '').trim() || 'Pasig Visitor',
    reviewId: reportInput.reviewId || null,
    reviewAuthor: reportInput.reviewAuthor || '',
    reviewComment: reportInput.reviewComment || '',
    reviewRating: reportInput.reviewRating || null,
    reviewMediaCount: Number(reportInput.reviewMediaCount) || 0,
    createdAt: formatReportTimestamp(),
    resolvedAt: '',
  };

  writeReports([created, ...current]);
  return created;
}

export function updateReportStatus(reportId, status) {
  const current = getReports();
  const updated = current.map((rep) => {
    if (rep.id !== reportId) return rep;
    return {
      ...rep,
      status,
      resolvedAt: status === 'Pending' ? '' : formatReportTimestamp(),
    };
  });
  writeReports(updated);
  return updated;
}

export function deleteReport(reportId) {
  const filtered = getReports().filter((rep) => rep.id !== reportId);
  writeReports(filtered);
  return filtered;
}

/**
 * Backward-compatible hook returning the spots array directly.
 */
export function usePasigSpots() {
  const [spots, setSpots] = useState(() => getSpots());

  useEffect(() => {
    const sync = () => setSpots(getSpots());
    window.addEventListener(SPOTS_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SPOTS_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return spots;
}

/**
 * Rich query hook with skeleton loading & weak-signal detection states.
 */
export function usePasigSpotsQuery() {
  const [spots, setSpots] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSlowConnection, setIsSlowConnection] = useState(false);

  const loadSpots = useCallback(() => {
    setIsLoading(true);
    setIsSlowConnection(false);

    const delay = getConfiguredNetworkDelay();
    const slowTimer = setTimeout(() => {
      setIsSlowConnection(true);
    }, 1800);

    const loadTimer = setTimeout(() => {
      clearTimeout(slowTimer);
      setSpots(getSpots());
      setIsLoading(false);
      setIsSlowConnection(false);
    }, delay);

    return () => {
      clearTimeout(slowTimer);
      clearTimeout(loadTimer);
    };
  }, []);

  useEffect(() => {
    const cleanup = loadSpots();

    const sync = () => {
      setSpots(getSpots());
      setIsLoading(false);
      setIsSlowConnection(false);
    };

    window.addEventListener(SPOTS_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      cleanup();
      window.removeEventListener(SPOTS_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [loadSpots]);

  return { spots, isLoading, isSlowConnection, reload: loadSpots };
}

export function useFerryAdvisory() {
  const [advisory, setAdvisory] = useState(() => getFerryAdvisory());

  useEffect(() => {
    const sync = () => setAdvisory(getFerryAdvisory());
    window.addEventListener(ADVISORY_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(ADVISORY_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return advisory;
}

export function usePasigReports() {
  const [reports, setReports] = useState(() => getReports());

  useEffect(() => {
    const sync = () => setReports(getReports());
    window.addEventListener(REPORTS_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(REPORTS_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return reports;
}