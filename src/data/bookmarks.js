import { apiRequest } from '../api/http';

export async function getBookmarks() {
  const { spotIds } = await apiRequest('/api/bookmarks');
  return spotIds;
}

export async function addBookmark(spotId) {
  await apiRequest(`/api/bookmarks/${spotId}`, { method: 'PUT' });
}

export async function removeBookmark(spotId) {
  await apiRequest(`/api/bookmarks/${spotId}`, { method: 'DELETE' });
}
