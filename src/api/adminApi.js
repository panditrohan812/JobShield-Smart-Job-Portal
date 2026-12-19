import { buildApiUrl } from './apiConfig';

const JOBS_BASE_URL = buildApiUrl('/api/jobs');
const APPLICATIONS_BASE_URL = buildApiUrl('/api/applications');

async function requestAdminJson(url, options = {}) {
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
    throw new Error(err.message || 'Network error while connecting to admin API.');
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
    throw new Error('Failed to parse admin server response.');
  }

  if (!response.ok) {
    const error = new Error(payload?.message || `Request failed with HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return payload;
}

export async function createJobAdminApi(jobData) {
  return requestAdminJson(JOBS_BASE_URL, {
    method: 'POST',
    body: jobData,
  });
}

export async function updateJobAdminApi(jobId, jobData) {
  return requestAdminJson(`${JOBS_BASE_URL}/${encodeURIComponent(jobId)}`, {
    method: 'PUT',
    body: jobData,
  });
}

export async function deleteJobAdminApi(jobId) {
  return requestAdminJson(`${JOBS_BASE_URL}/${encodeURIComponent(jobId)}`, {
    method: 'DELETE',
  });
}

export async function fetchAllApplicationsAdminApi({ signal } = {}) {
  return requestAdminJson(`${APPLICATIONS_BASE_URL}/admin/all`, {
    method: 'GET',
    signal,
  });
}

export async function updateApplicationStatusAdminApi(applicationId, status) {
  return requestAdminJson(`${APPLICATIONS_BASE_URL}/${encodeURIComponent(applicationId)}`, {
    method: 'PUT',
    body: { status },
  });
}

export async function deleteApplicationAdminApi(applicationId) {
  return requestAdminJson(`${APPLICATIONS_BASE_URL}/${encodeURIComponent(applicationId)}`, {
    method: 'DELETE',
  });
}
