import { useEffect, useState } from 'react';
import { apiRequest } from '../api/http';

const SPOTS_EVENT = 'pasigspot:spots-updated';
const REPORTS_EVENT = 'pasigspot:reports-updated';

export async function getSpots() {
  const { spots } = await apiRequest('/api/spots');
  return spots;
}

export async function getSpotById(spotId) {
  const { spot } = await apiRequest(`/api/spots/${Number(spotId)}`);
  return spot;
}

export async function saveSpot(spot) {
  const isEditing =
    spot.spot_id !== null &&
    spot.spot_id !== undefined &&
    Number.isInteger(Number(spot.spot_id));
  const result = await apiRequest(
    isEditing ? `/api/admin/spots/${spot.spot_id}` : '/api/admin/spots',
    {
      method: isEditing ? 'PUT' : 'POST',
      body: spot,
    }
  );
  window.dispatchEvent(new Event(SPOTS_EVENT));
  return result.spot;
}

export async function uploadSpotImage(file) {
  const { imageUrl } = await apiRequest('/api/admin/spot-images', {
    method: 'POST',
    body: file,
  });
  return imageUrl;
}

export async function deleteSpot(spotId) {
  await apiRequest(`/api/admin/spots/${spotId}`, { method: 'DELETE' });
  window.dispatchEvent(new Event(SPOTS_EVENT));
}

export async function submitReport(report) {
  const result = await apiRequest('/api/reports', {
    method: 'POST',
    body: report,
  });
  window.dispatchEvent(new Event(REPORTS_EVENT));
  return result;
}

export async function updateReport(reportId, updates) {
  const result = await apiRequest(`/api/admin/reports/${reportId}`, {
    method: 'PATCH',
    body: updates,
  });
  window.dispatchEvent(new Event(REPORTS_EVENT));
  window.dispatchEvent(new Event(SPOTS_EVENT));
  window.dispatchEvent(new Event('pasigspot:reviews-updated'));
  return result;
}

export function usePasigSpots() {
  const [spots, setSpots] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadSpots = () => {
      getSpots()
        .then((nextSpots) => {
          if (!active) return;
          setSpots(nextSpots);
          setError('');
        })
        .catch((loadError) => {
          if (active) setError(loadError.message);
        });
    };

    loadSpots();
    window.addEventListener(SPOTS_EVENT, loadSpots);
    return () => {
      active = false;
      window.removeEventListener(SPOTS_EVENT, loadSpots);
    };
  }, []);

  return { spots, error };
}

export function usePasigReports() {
  const [reports, setReports] = useState([]);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    apiRequest('/api/admin/reports')
      .then(({ reports: nextReports }) => {
        if (!active) return;
        setReports(nextReports);
        setError('');
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      });

    return () => {
      active = false;
    };
  }, [version]);

  useEffect(() => {
    const refresh = () => setVersion((current) => current + 1);
    window.addEventListener(REPORTS_EVENT, refresh);
    return () => window.removeEventListener(REPORTS_EVENT, refresh);
  }, []);

  return { reports, error };
}
