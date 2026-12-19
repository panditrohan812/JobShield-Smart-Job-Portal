import { buildApiUrl } from './apiConfig';

const USERS_BASE_URL = buildApiUrl('/api/users');

/**
 * Shared JSON request helper for cookie-based JobShield user profile endpoints.
 */
async function requestUserJson(url, options = {}) {
  const { method = 'GET', body } = options;

  const headers = {
    Accept: 'application/json',
  };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new Error(err.message || 'Network error while updating user profile.');
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) {
      const error = new Error(`Request failed with HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }
    throw new Error('Failed to parse user profile server response.');
  }

  if (!response.ok) {
    const error = new Error(payload?.message || `Request failed with HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return payload;
}

/**
 * Update authenticated user's own name and skills in MongoDB.
 */
export async function updateUserProfileApi({ name, skills }) {
  return requestUserJson(`${USERS_BASE_URL}/profile`, {
    method: 'PUT',
    body: { name, skills },
  });
}

/**
 * Update authenticated jobseeker's preferences in MongoDB.
 */
export async function updateUserPreferencesApi({
  experience,
  expectedSalary,
  preferredLocation,
  preferredWorkMode,
}) {
  return requestUserJson(`${USERS_BASE_URL}/preferences`, {
    method: 'PUT',
    body: {
      experience,
      expectedSalary,
      preferredLocation,
      preferredWorkMode,
    },
  });
}
