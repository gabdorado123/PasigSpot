import { apiRequest } from './http';

export async function registerAccount({ name, email, password }) {
  const { user } = await apiRequest('/api/auth/register', {
    method: 'POST',
    body: { name, email, password },
  });
  return user;
}

export async function signIn({ email, password }) {
  const { user } = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  return user;
}

export async function getCurrentUser() {
  const { user } = await apiRequest('/api/auth/me');
  return user;
}

export async function signOut() {
  await apiRequest('/api/auth/logout', { method: 'POST' });
}
