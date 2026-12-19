import { buildApiUrl } from './apiConfig';

const APPLICATIONS_BASE_URL = buildApiUrl('/api/applications');

/**
 * Shared JSON request helper for cookie-based JobShield applications API.
 */
async function requestApplicationsJson(url, options = {}) {
  const { method = 'GET', body, signal } = options;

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
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw err;
    }
    throw new Error(err.message || 'Network error while connecting to applications service.');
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
    throw new Error('Failed to parse applications server response.');
  }

  if (!response.ok) {
    const error = new Error(payload?.message || `Request failed with HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return payload;
}

/**
 * Submit a job application as the authenticated jobseeker.
 */
export async function applyForJobApi(jobId, { coverLetter = '', resume = '' } = {}) {
  return requestApplicationsJson(`${APPLICATIONS_BASE_URL}/${encodeURIComponent(jobId)}`, {
    method: 'POST',
    body: { coverLetter, resume },
  });
}

/**
 * Fetch all applications belonging to the authenticated jobseeker.
 */
export async function fetchMyApplicationsApi({ signal } = {}) {
  return requestApplicationsJson(`${APPLICATIONS_BASE_URL}/my-applications`, {
    method: 'GET',
    signal,
  });
}

/**
 * Cancel a pending application owned by the authenticated jobseeker.
 */
export async function cancelApplicationApi(applicationId) {
  return requestApplicationsJson(`${APPLICATIONS_BASE_URL}/cancel/${encodeURIComponent(applicationId)}`, {
    method: 'PUT',
  });
}
